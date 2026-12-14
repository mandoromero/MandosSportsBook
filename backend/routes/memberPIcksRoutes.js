import express from "express";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

/*-----------------------------
      SAVE NFL MEMBER PICKS
------------------------------*/

router.post("/", protect, async (req, res) => {
  let client;

  try {
    const memberId = req.user.id;

    const {
      week,
      season = 2026,
      mondayTotalPoints,
      picks,
    } = req.body;

    const nflWeek = Number(week);
    const nflSeason = Number(season);
    const totalPoints = Number(mondayTotalPoints);

    /*----------------------------------
        1. VALIDATE SUBMISSION
    ----------------------------------*/

    if (
      !Number.isInteger(nflWeek) ||
      nflWeek < 1 ||
      nflWeek > 18 ||
      !Number.isInteger(nflSeason)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid NFL week or season.",
      });
    }

    if (!Array.isArray(picks) || picks.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No picks were submitted.",
      });
    }

    if (
      mondayTotalPoints == null ||
      String(mondayTotalPoints).trim() === "" ||
      !Number.isInteger(totalPoints) ||
      totalPoints < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid Monday Night total points.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");

    console.log("Member:", memberId);
    console.log("Season:", nflSeason);
    console.log("Week:", nflWeek);

    /*----------------------------------
        2. GET VALID NFL GAMES
    ----------------------------------*/

    const gamesResult = await client.query(
      `
      SELECT
        game_id,
        away_team,
        home_team
      FROM public.nfl_games
      WHERE season = $1
      AND week = $2
      `,
      [nflSeason, nflWeek]
    );

    const validGames = new Map(
      gamesResult.rows.map((game) => [
        String(game.game_id),
        game,
      ])
    );

    // Verify that scheduled games exist
    if (validGames.size === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "No scheduled games found for this season and week.",
      });
    }

    /*----------------------------------
        3. VALIDATE GAME IDS AND TEAMS
    ----------------------------------*/

    const picksJson = Object.create(null);

    for (const pick of picks) {
      const gameId = String(pick?.game_id ?? "");
      const pickedTeam = pick?.picked_team;

      const game = validGames.get(gameId);

      // Verify that the game exists
      if (!game) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          success: false,
          message: `Invalid game ID: ${gameId}`,
        });
      }

      // Verify that the selected team belongs to the game
      if (
        pickedTeam !== game.away_team &&
        pickedTeam !== game.home_team
      ) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          success: false,
          message: `Invalid team selection for game ${gameId}`,
        });
      }

      // Prevent duplicate selections
      if (Object.hasOwn(picksJson, gameId)) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          success: false,
          message: `Duplicate selection for game ${gameId}`,
        });
      }

      // Save validated selection
      picksJson[gameId] = pickedTeam;
    }

    /*----------------------------------
        4. VALIDATE COMPLETE ENTRY
    ----------------------------------*/

    const requiredPicks = validGames.size;
    const submittedPicks = Object.keys(picksJson).length;
    const missingPicks = requiredPicks - submittedPicks;

    if (submittedPicks !== requiredPicks) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: `Incomplete entry. You must select a team for all ${requiredPicks} games.`,
        requiredPicks,
        submittedPicks,
        missingPicks,
      });
    }

    console.log("Required Picks:", requiredPicks);
    console.log("Submitted Picks:", submittedPicks);
    console.log("Missing Picks:", missingPicks);
    console.log("Entry Validation: Complete");

    /*----------------------------------
        5. CREATE PICK CARD ENTRY
    ----------------------------------*/

    const entryResult = await client.query(
      `
      INSERT INTO public.pick_cards
        (
          member_id,
          season,
          week,
          monday_total_points
        )
      VALUES ($1, $2, $3, $4)
      RETURNING id
      `,
      [memberId, nflSeason, nflWeek, totalPoints]
    );

    const entryId = entryResult.rows[0].id;

    console.log("Created Entry:", entryId);

    /*----------------------------------
        6. CREATE ENTRY CODE
        Format: memberId-week-entryId
    ----------------------------------*/

    const entryCode =
      `${memberId}-${nflWeek}-${entryId}`;

    await client.query(
      `
      UPDATE public.pick_cards
      SET entry_code = $1
      WHERE id = $2
      `,
      [entryCode, entryId]
    );

    /*----------------------------------
        7. SAVE JSONB PICKS
    ----------------------------------*/

    await client.query(
      `
      INSERT INTO public.card_picks
        (card_id, week, picks)
      VALUES ($1, $2, $3)
      `,
      [entryId, nflWeek, JSON.stringify(picksJson)]
    );

    /*----------------------------------
        8. COMMIT TRANSACTION
    ----------------------------------*/

    await client.query("COMMIT");

    console.log("Saved Picks:", picksJson);
    console.log("Entry Code:", entryCode);

    /*----------------------------------
        9. RETURN SUCCESS RESPONSE
    ----------------------------------*/

    return res.json({
      success: true,
      entryId,
      entryCode,
      season: nflSeason,
      week: nflWeek,
      requiredPicks,
      submittedPicks,
      message: "Entry submitted successfully!",
    });

  } catch (err) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackErr) {
        console.error("ROLLBACK ERROR:", rollbackErr);
      }
    }

    console.error("🔥 BACKEND ERROR:", err.message);
    console.error("🔥 STACK:", err.stack);

    return res.status(500).json({
      success: false,
      message: "Unable to submit picks.",
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

export default router;
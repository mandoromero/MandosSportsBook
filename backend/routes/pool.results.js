import express from "express";
import pool from "../config/db.js";

const router = express.Router();

/*================================
      NFL POOL RESULTS
================================*/

router.get("/:week", async (req, res) => {
  try {
    const week = Number(req.params.week);
    const season = Number(req.query.season ?? 2026);

    if (
      !Number.isInteger(week) ||
      week < 1 ||
      week > 18 ||
      !Number.isInteger(season)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid NFL week or season.",
      });
    }

    /*----------------------------------
        1. GET NFL GAMES
    ----------------------------------*/

    const gamesResult = await pool.query(
      `
      SELECT
        game_id,
        season,
        week,
        away_team,
        home_team,
        commence_time,
        is_monday_night,
        away_score,
        home_score,
        winning_team,
        game_status,
        is_completed,

        CASE
          WHEN is_monday_night = TRUE
            AND is_completed = TRUE
          THEN away_score + home_score
          ELSE NULL
        END AS actual_total_points

      FROM public.nfl_games
      WHERE season = $1 AND week = $2
      ORDER BY commence_time
      `,
      [season, week]
    );

    /*----------------------------------
        2. GET MEMBER ENTRIES
    ----------------------------------*/

    const entriesResult = await pool.query(
      `
      SELECT
        pc.id AS card_id,
        pc.entry_code,
        pc.member_id,
        pc.season,
        pc.week,
        pc.monday_total_points,
        m.username,
        m.first_name,
        m.last_name,
        COALESCE(cp.picks, '{}'::jsonb) AS picks

      FROM public.pick_cards pc

      INNER JOIN public.members m
        ON m.id = pc.member_id

      LEFT JOIN public.card_picks cp
        ON cp.card_id = pc.id

      WHERE pc.season = $1 AND pc.week = $2

      ORDER BY m.username, pc.id
      `,
  [season, week]
);

    /*----------------------------------
        3. RETURN POOL RESULTS
    ----------------------------------*/

    res.json({
      success: true,
      season,
      week,
      games: gamesResult.rows,
      entries: entriesResult.rows,
    });

  } catch (err) {
    console.error("NFL RESULTS ERROR:", err);

    res.status(500).json({
      success: false,
      message: "Unable to load NFL Pool Results.",
    });
  }
});

export default router;
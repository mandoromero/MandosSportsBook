import express from "express";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

/*========================================
        GET NFL SEASON RESULTS
========================================*/

router.get("/:season", protect, async (req, res) => {
  try {
    const season = Number(req.params.season);

    /*----------------------------------
        1. VALIDATE SEASON
    ----------------------------------*/

    if (!Number.isInteger(season) || season < 1920) {
      return res.status(400).json({
        success: false,
        message: "Invalid NFL season.",
      });
    }

    /*----------------------------------
        2. CALCULATE SEASON STANDINGS
    ----------------------------------*/

    const results = await pool.query(
      `
      WITH single_pick_rows AS (
        SELECT card_id
        FROM public.card_picks
        GROUP BY card_id
        HAVING COUNT(*) = 1
      ),

      card_results AS (
        SELECT
          pc.id AS card_id,
          pc.member_id,
          pc.season,
          pc.week,

          COUNT(ng.game_id) AS required_picks,

          COUNT(ng.game_id) FILTER (
            WHERE cp.picks ->> ng.game_id
              IN (ng.away_team, ng.home_team)
          ) AS submitted_picks,

          COUNT(ng.game_id) FILTER (
            WHERE ng.is_completed = TRUE
            AND ng.winning_team IS NOT NULL
            AND cp.picks ->> ng.game_id = ng.winning_team
          ) AS wins,

          COUNT(ng.game_id) FILTER (
            WHERE ng.is_completed = TRUE
            AND ng.winning_team IS NOT NULL
            AND cp.picks ->> ng.game_id <> ng.winning_team
          ) AS losses

        FROM public.pick_cards pc

        INNER JOIN single_pick_rows spr
          ON spr.card_id = pc.id

        INNER JOIN public.card_picks cp
          ON cp.card_id = pc.id

        INNER JOIN public.nfl_games ng
          ON ng.season = pc.season
          AND ng.week = pc.week

        WHERE pc.season = $1

        GROUP BY
          pc.id,
          pc.member_id,
          pc.season,
          pc.week,
          cp.picks
      ),

      qualified_entries AS (
        SELECT *
        FROM card_results
        WHERE required_picks > 0
        AND submitted_picks = required_picks
      ),

      ranked_entries AS (
        SELECT
          *,
          ROW_NUMBER() OVER (
            PARTITION BY member_id, season, week
            ORDER BY
              wins DESC,
              losses ASC,
              card_id ASC
          ) AS weekly_rank

        FROM qualified_entries
      ),

      best_weekly_entries AS (
        SELECT *
        FROM ranked_entries
        WHERE weekly_rank = 1
      ),

      season_totals AS (
        SELECT
          member_id,
          SUM(wins)::INTEGER AS wins,
          SUM(losses)::INTEGER AS losses,
          COUNT(*)::INTEGER AS weeks_played

        FROM best_weekly_entries

        GROUP BY member_id
      )

      SELECT
        st.member_id,
        m.username,
        st.wins,
        st.losses,
        st.weeks_played,

        CASE
          WHEN st.wins + st.losses = 0 THEN 0
          ELSE
            st.wins::NUMERIC /
            (st.wins + st.losses) * 100
        END AS winning_percentage

      FROM season_totals st

      INNER JOIN public.members m
        ON m.id = st.member_id

      ORDER BY
        winning_percentage DESC,
        st.wins DESC,
        st.member_id ASC
      `,
      [season]
    );

    /*----------------------------------
        3. RETURN SEASON STANDINGS
    ----------------------------------*/

    console.log("NFL SEASON:", season);
    console.log("SEASON STANDINGS:", results.rows);

    return res.json({
      success: true,
      season,
      standings: results.rows,
    });

  } catch (err) {
    console.error("SEASON RESULTS ERROR:", err.message);
    console.error("STACK:", err.stack);

    return res.status(500).json({
      success: false,
      message: "Unable to load season results.",
    });
  }
});

export default router;
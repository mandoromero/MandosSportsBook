import axios from "axios";
import pool from "../config/db.js";

const ESPN_NFL_BASE_URL =
  "https://site.api.espn.com/apis/site/v2/sports/football/nfl";

const NFL_TIMEZONE = "America/New_York";

const POOL_SEASON_START = Date.UTC(2026, 8, 9);

/*================================
      GET EASTERN DATE PARTS
================================*/

function getEasternDateParts(gameDate) {
  const date = new Date(gameDate);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: NFL_TIMEZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "long",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);

  const getPart = (type) =>
    parts.find((part) => part.type === type)?.value;

  return {
    year: Number(getPart("year")),
    month: Number(getPart("month")),
    day: Number(getPart("day")),
    weekday: getPart("weekday"),
    hour: Number(getPart("hour")),
    minute: Number(getPart("minute")),
  };
}

/*================================
      CALCULATE NFL POOL WEEK
================================*/

function getPoolWeek(gameDate) {
  const easternDate = getEasternDateParts(gameDate);

  if (!easternDate) {
    return null;
  }

  const currentDate = Date.UTC(
    easternDate.year,
    easternDate.month - 1,
    easternDate.day
  );

  const daysSinceStart = Math.floor(
    (currentDate - POOL_SEASON_START) /
      (1000 * 60 * 60 * 24)
  );

  if (daysSinceStart < 0) {
    return null;
  }

  const week = Math.floor(daysSinceStart / 7) + 1;

  return week <= 18 ? week : null;
}

/*================================
      IDENTIFY MONDAY NIGHT GAME
================================*/

function isMondayNightGame(gameDate) {
  const easternDate = getEasternDateParts(gameDate);

  if (!easternDate) {
    return false;
  }

  return (
    easternDate.weekday === "Monday" &&
    easternDate.hour >= 17
  );
}

/*================================
      VALIDATE GAME SCORES
================================*/

function parseScore(score) {
  if (
    score === null ||
    score === undefined ||
    String(score).trim() === ""
  ) {
    return null;
  }

  const parsedScore = Number(score);

  return Number.isInteger(parsedScore) &&
    parsedScore >= 0
    ? parsedScore
    : null;
}

/*================================
      GET NFL GAME RESULTS
================================*/

function getGameResults(event, away, home) {
  const competition = event.competitions?.[0];

  const status =
    competition?.status?.type ||
    event.status?.type;

  const gameStatus =
    status?.name || "STATUS_UNKNOWN";

  const isFinal =
    status?.completed === true &&
    status?.state === "post" &&
    gameStatus === "STATUS_FINAL";

  const hasStarted =
    status?.state === "in" || isFinal;

  const awayScore = hasStarted
    ? parseScore(away.score)
    : null;

  const homeScore = hasStarted
    ? parseScore(home.score)
    : null;

  const isCompleted =
    isFinal &&
    awayScore !== null &&
    homeScore !== null;

  let winningTeam = null;

  // Only determine a winner after the game is final.
  if (isCompleted) {
    if (awayScore > homeScore) {
      winningTeam = away.team.displayName;
    } else if (homeScore > awayScore) {
      winningTeam = home.team.displayName;
    }
  }

  return {
    awayScore,
    homeScore,
    winningTeam,
    gameStatus,
    isCompleted,
  };
}

/*================================
      FETCH NFL GAMES BY WEEK
================================*/

async function getNFLWeekGames(season, week) {
  const response = await axios.get(
    `${ESPN_NFL_BASE_URL}/scoreboard`,
    {
      params: {
        year: season,
        seasontype: 2,
        week,
      },
      timeout: 15000,
    }
  );

  return response.data?.events || [];
}

/*================================
      FETCH COMPLETE NFL SEASON
================================*/

async function getNFLSeasonGames(season) {
  const allGames = [];

  for (let week = 1; week <= 18; week++) {
    console.log(
      `🏈 ESPN: Fetching ${season} regular-season Week ${week}...`
    );

    const games = await getNFLWeekGames(
      season,
      week
    );

    console.log(
      `🏈 ESPN: Week ${week} returned ${games.length} games`
    );

    allGames.push(...games);
  }

  if (allGames.length === 0) {
    throw new Error(
      `ESPN returned no NFL games for ${season}.`
    );
  }

  // Remove duplicate ESPN game IDs.
  return [
    ...new Map(
      allGames.map((game) => [
        String(game.id),
        game,
      ])
    ).values(),
  ];
}

/*================================
      SYNCHRONIZE NFL SEASON
================================*/

export async function syncNFLSeason(season = 2026) {
  if (!Number.isInteger(Number(season))) {
    throw new Error("Invalid NFL season.");
  }

  season = Number(season);

  if (season !== 2026) {
    throw new Error(
      "The pool season start date is currently configured for 2026."
    );
  }

  const games = await getNFLSeasonGames(season);

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const event of games) {
    const competition = event.competitions?.[0];
    const competitors =
      competition?.competitors || [];

    const away = competitors.find(
      (team) => team.homeAway === "away"
    );

    const home = competitors.find(
      (team) => team.homeAway === "home"
    );

    if (
      !event.id ||
      !event.date ||
      !away?.team?.displayName ||
      !home?.team?.displayName
    ) {
      console.warn(
        "⚠️ Skipping incomplete game:",
        event.id
      );

      skipped++;
      continue;
    }

    const gameDate = new Date(event.date);

    if (Number.isNaN(gameDate.getTime())) {
      console.warn(
        "⚠️ Invalid kickoff timestamp:",
        event.id
      );

      skipped++;
      continue;
    }

    const poolWeek = getPoolWeek(event.date);

    if (!poolWeek) {
      console.warn(
        `⚠️ Game ${event.id} falls outside the configured pool weeks:`,
        event.date
      );

      skipped++;
      continue;
    }

    const commenceTime = gameDate.toISOString();

    const isMondayNight =
      isMondayNightGame(event.date);

    // Retrieve game scores and winning team.
    const {
      awayScore,
      homeScore,
      winningTeam,
      gameStatus,
      isCompleted,
    } = getGameResults(event, away, home);

    const result = await pool.query(
      `
      INSERT INTO public.nfl_games (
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
        is_completed
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6::timestamptz,
        $7,
        $8,
        $9,
        $10,
        $11,
        $12
      )

      ON CONFLICT (game_id)
      DO UPDATE SET
        season = EXCLUDED.season,
        week = EXCLUDED.week,
        away_team = EXCLUDED.away_team,
        home_team = EXCLUDED.home_team,
        commence_time = EXCLUDED.commence_time,
        is_monday_night = EXCLUDED.is_monday_night,
        away_score = EXCLUDED.away_score,
        home_score = EXCLUDED.home_score,
        winning_team = EXCLUDED.winning_team,
        game_status = EXCLUDED.game_status,
        is_completed = EXCLUDED.is_completed

      RETURNING (xmax = 0) AS inserted
      `,
      [
        String(event.id),
        season,
        poolWeek,
        away.team.displayName,
        home.team.displayName,
        commenceTime,
        isMondayNight,
        awayScore,
        homeScore,
        winningTeam,
        gameStatus,
        isCompleted,
      ]
    );

    if (result.rows[0].inserted) {
      inserted++;
    } else {
      updated++;
    }
  }

  /*================================
        VERIFY GAMES BY POOL WEEK
  ================================*/

  const countResult = await pool.query(
    `
    SELECT
      week,

      COUNT(*)::int AS total_games,

      COUNT(*) FILTER (
        WHERE is_monday_night = TRUE
      )::int AS monday_night_games,

      COUNT(*) FILTER (
        WHERE is_completed = TRUE
      )::int AS completed_games,

      COUNT(*) FILTER (
        WHERE is_completed = FALSE
      )::int AS pending_games

    FROM public.nfl_games
    WHERE season = $1
    GROUP BY week
    ORDER BY week
    `,
    [season]
  );

  const gamesByWeek = countResult.rows;

  console.log(
    "✅ Games stored by pool week:",
    gamesByWeek
  );

  return {
    season,
    apiGames: games.length,
    inserted,
    updated,
    skipped,
    gamesByWeek,
  };
}
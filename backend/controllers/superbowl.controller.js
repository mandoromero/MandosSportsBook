import pool from "../config/db.js";

// ========================================
// Validate diagonal headers
// ========================================

const validateHeaders = (headers) => {
  return (
    Array.isArray(headers) &&
    headers.length === 5 &&
    headers.every(
      (header) =>
        header !== null &&
        typeof header === "object" &&
        typeof header.upperLeft === "string" &&
        typeof header.lowerRight === "string"
    )
  );
};

// ========================================
// Validate the 25 data cells
// ========================================

const validateCells = (cells) => {
  return (
    Array.isArray(cells) &&
    cells.length === 5 &&
    cells.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 5 &&
        row.every(
          (cell) => typeof cell === "string"
        )
    )
  );
};

// ========================================
// GET SUPER BOWL TABLE
// ========================================

export const getSuperBowlTable = async (req, res) => {
  try {
    const season = Number(req.params.season);

    // Validate season

    if (
      !Number.isInteger(season) ||
      season < 1966 ||
      season > 2100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid season",
      });
    }

    // Retrieve the Super Bowl table

    const result = await pool.query(
      `
      SELECT
        id,
        season,
        game_id,
        afc_team,
        nfc_team,
        column_headers,
        row_headers,
        cells,
        updated_by,
        created_at,
        updated_at
      FROM public.super_bowl_tables
      WHERE season = $1
      `,
      [season]
    );

    // Verify the table exists

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Super Bowl table not found",
      });
    }

    return res.status(200).json({
      success: true,
      table: result.rows[0],
    });

  } catch (error) {
    console.error(
      "GET SUPER BOWL TABLE ERROR:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve Super Bowl table",
    });
  }
};

// ========================================
// UPDATE SUPER BOWL TABLE
// ADMINISTRATORS ONLY
// ========================================

export const updateSuperBowlTable = async (req, res) => {
  try {

    // Verify authenticated user

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    // Verify administrator privileges

    if (req.user.isAdmin !== true) {
      return res.status(403).json({
        success: false,
        message: "Administrator access required",
      });
    }

    const season = Number(req.params.season);

    // Validate season

    if (
      !Number.isInteger(season) ||
      season < 1966 ||
      season > 2100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid season",
      });
    }

    const {
      columnHeaders,
      rowHeaders,
      cells,
    } = req.body ?? {};

    // Validate column headers

    if (!validateHeaders(columnHeaders)) {
      return res.status(400).json({
        success: false,
        message: "Invalid column headers",
      });
    }

    // Validate row headers

    if (!validateHeaders(rowHeaders)) {
      return res.status(400).json({
        success: false,
        message: "Invalid row headers",
      });
    }

    // Validate data cells

    if (!validateCells(cells)) {
      return res.status(400).json({
        success: false,
        message: "Invalid table cells",
      });
    }

    // Update the Super Bowl table

    const result = await pool.query(
      `
      UPDATE public.super_bowl_tables
      SET
        column_headers = $1::jsonb,
        row_headers = $2::jsonb,
        cells = $3::jsonb,
        updated_by = $4,
        updated_at = CURRENT_TIMESTAMP
      WHERE season = $5
      RETURNING *
      `,
      [
        JSON.stringify(columnHeaders),
        JSON.stringify(rowHeaders),
        JSON.stringify(cells),
        req.user.id,
        season,
      ]
    );

    // Verify the table exists

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Super Bowl table not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Super Bowl table saved successfully",
      table: result.rows[0],
    });

  } catch (error) {
    console.error(
      "UPDATE SUPER BOWL TABLE ERROR:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to update Super Bowl table",
    });
  }
};
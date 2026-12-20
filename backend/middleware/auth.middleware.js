import jwt from "jsonwebtoken";
import pool from "../config/db.js";

/* =========================
   PROTECT ROUTES
========================= */

export const protect = async (req, res, next) => {
  try {

    const authHeader = req.headers.authorization;

    /* =========================
       CHECK HEADER
    ========================= */

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    /* =========================
       GET TOKEN
    ========================= */

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    /* =========================
       VERIFY TOKEN
    ========================= */

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    /* =========================
       FIND USER
    ========================= */

    const result = await pool.query(
      `
      SELECT
        id,
        first_name,
        middle_initial,
        last_name,
        gender,
        username,
        email,
        phone,
        dob,
        "isAdmin"
      FROM members
      WHERE id = $1
      `,
      [decoded.id]
    );

    /* =========================
       VERIFY USER EXISTS
    ========================= */

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    /* =========================
       ATTACH USER TO REQUEST
    ========================= */

    req.user = result.rows[0];

    next();

  } catch (error) {

    console.error("AUTH ERROR:", error.name);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }

    return res.status(500).json({
      message: "Server error",
    });
  }
};

/* =========================
   ADMIN AUTHORIZATION
========================= */

export const requireAdmin = (req, res, next) => {

  if (!req.user) {
    return res.status(401).json({
      message: "Not authorized",
    });
  }

  if (req.user.isAdmin !== true) {
    return res.status(403).json({
      message: "Administrator access required",
    });
  }

  next();
};

/* =========================
   PUBLIC ROUTE
========================= */

export const publicRoute = (req, res, next) => {
  next();
};
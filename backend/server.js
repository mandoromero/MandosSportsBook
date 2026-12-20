import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db.js";

import sportsRoutes from "./routes/sports.routes.js";
import memberPicksRoutes from "./routes/memberPIcksRoutes.js";
import authRoutes from "./routes/auth.routes.js";
import nflResultsRoutes from "./routes/pool.results.js";
import nflScheduleRoutes from "./routes/nflSchedule.routes.js";
import seasonResultsRoutes from "./routes/season.results.js";
import superbowlRoutes from "./routes/superbowl.routes.js";

dotenv.config();

const app = express();

/*----------------------------------
    MIDDLEWARE
----------------------------------*/

app.use(cors());
app.use(express.json());

/*----------------------------------
    API HEALTH CHECK
----------------------------------*/

app.get("/", (req, res) => {
  res.send("🔥 API is running...");
});

/*----------------------------------
    AUTHENTICATION ROUTES
----------------------------------*/

app.use("/api/auth", authRoutes);

/*----------------------------------
    MEMBER PICKS ROUTES
----------------------------------*/

app.use("/api/member-picks", memberPicksRoutes);

/*----------------------------------
    NFL WEEKLY RESULTS
----------------------------------*/

app.use("/api/nfl/results", nflResultsRoutes);

/*----------------------------------
    NFL SCHEDULE
----------------------------------*/

app.use("/api/nfl/schedule", nflScheduleRoutes);

/*----------------------------------
    NFL SEASON RESULTS
----------------------------------*/

app.use("/api/nfl/season-results", seasonResultsRoutes);

/*===================================
    SUPER BOWL ROUTES
===================================*/

app.use("/api/superbowl", superbowlRoutes);

/*----------------------------------
    SPORTS ROUTES
----------------------------------*/

app.use("/sports", sportsRoutes);

/*----------------------------------
    TEST DATABASE CONNECTION
----------------------------------*/

(async () => {
  try {
    await pool.query("SELECT 1");
    console.log("📡 Connected to PostgreSQL");
  } catch (err) {
    console.error("❌ DB Connection Error:", err.message);
  }
})();

/*----------------------------------
    START SERVER
----------------------------------*/

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`🔥 Server running on port ${PORT}`);
});
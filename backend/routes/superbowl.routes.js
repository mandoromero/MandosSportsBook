import express from "express";

import {
  getSuperBowlTable,
  updateSuperBowlTable,
} from "../controllers/superbowl.controller.js";

import {
  protect,
  requireAdmin,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// ========================================
// GET SUPER BOWL TABLE
// All authenticated members
// ========================================

router.get(
  "/:season",
  protect,
  getSuperBowlTable
);

// ========================================
// UPDATE SUPER BOWL TABLE
// Administrators only
// ========================================

router.put(
  "/:season",
  protect,
  requireAdmin,
  updateSuperBowlTable
);

export default router;
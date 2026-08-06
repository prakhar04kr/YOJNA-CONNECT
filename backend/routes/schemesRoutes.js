import { Router } from "express";
import { asyncHandler } from "../middleware/errors.js";
import {
  getSchemeById,
  listSchemes,
  getPopularSchemes,
  getSchemesStats,
  getRelatedSchemes,
} from "../controllers/schemesController.js";

const router = Router();

router.get("/popular", asyncHandler(getPopularSchemes));
router.get("/stats", asyncHandler(getSchemesStats));
router.get("/:id/related", asyncHandler(getRelatedSchemes));
router.get("/:id", asyncHandler(getSchemeById));
router.get("/", asyncHandler(listSchemes));

export default router;

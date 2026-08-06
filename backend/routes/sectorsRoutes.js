import { Router } from "express";
import { asyncHandler } from "../middleware/errors.js";
import { listSectors } from "../controllers/sectorsController.js";

const router = Router();
router.get("/", asyncHandler(listSectors));
export default router;

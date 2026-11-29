import { Router } from "express";
import {
  createItem,
  deleteMyItem,
  getItem,
  getItemStats,
  getMyItems,
  getPossibleMatches,
  listItems,
  updateItem
} from "../controllers/itemController.js";
import { protect } from "../middleware/auth.js";
import { createClaim } from "../controllers/claimController.js";

const router = Router();

router.get("/", listItems);
router.get("/stats", getItemStats);
router.get("/mine", protect, getMyItems);
router.post("/", protect, createItem);

router.get("/:id/matches", getPossibleMatches);
router.post("/:id/claims", protect, createClaim);
router.get("/:id", getItem);
router.patch("/:id", protect, updateItem);
router.delete("/:id", protect, deleteMyItem);

export default router;

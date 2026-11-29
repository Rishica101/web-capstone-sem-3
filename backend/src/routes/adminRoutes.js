import { Router } from "express";
import {
  listAllItems,
  removeItem
} from "../controllers/adminController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(protect, requireRole("admin"));

router.get("/items", listAllItems);
router.delete("/items/:id", removeItem);

export default router;

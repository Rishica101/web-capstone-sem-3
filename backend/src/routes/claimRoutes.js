import { Router } from "express";
import {
  decideClaim,
  getClaimsForMyItems,
  getMyClaims
} from "../controllers/claimController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/mine", getMyClaims);
router.get("/for-my-items", getClaimsForMyItems);
router.patch("/:claimId", decideClaim);

export default router;

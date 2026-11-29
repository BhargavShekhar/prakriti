import { Router } from "express";
import { requireAuth } from "../../common/middleware/require-auth.js";
import { fetchCheckIn, submitCheckInController } from "./checkin.controllers.js";

const router = Router();

router.get("/", requireAuth, fetchCheckIn);
router.post("/", requireAuth, submitCheckInController);

export const checkInRouter: Router = router;
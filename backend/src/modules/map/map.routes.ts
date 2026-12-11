import { Router } from "express";
import { requireAuth } from "../../common/middleware/require-auth.js";
import { fetchMapData } from "./map.controllers.js";

const router = Router();

router.get("/", requireAuth, fetchMapData);

export const mapRouter: Router = router;
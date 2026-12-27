import { gangaRouter } from "../modules/ganga.js";
import { registerStudent } from "../modules/student.js";
import { adminRouter } from "../modules/admin/admin.routes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";

import { auth } from "../common/db/auth.js";
import { browserOrigins } from "../env.js";
import { globalErrorHandler } from "./utils/global-error-handler.js";
import { packRouter } from "../modules/packs/pack.routes.js";
import { questionRouter } from "../modules/questions/question.routes.js";
import { attemptRouter } from "../modules/attempts/attempt.routes.js";
import { leaderboardRouter } from "../modules/leaderbord/leaderboard.routes.js";
import { observationRouter } from "../modules/observations/observation.routes.js";
import { checkInRouter } from "../modules/checkin/checkin.routes.js";
import { mapRouter } from "../modules/map/map.routes.js";
import ApiError from "../common/utils/api-error.js";

import type { Express } from "express";

export function createExpressApp(): Express {
    const app = express();

    app.use(helmet());
    app.use(
        cors({
            origin: browserOrigins,
            credentials: true
        })
    );

    app.all("/api/auth/{*splat}", toNodeHandler(auth));

    app.use(express.json());
    app.post("/api/students/register", registerStudent);
    app.use("/api/admin", adminRouter);

    app.get("/health", (_req, res) => res.status(200).json({
        healthy: true
    }));

    app.use("/api/packs", packRouter);
    app.use("/api/packs", questionRouter);
    app.use("/api", attemptRouter);
    app.use("/api", leaderboardRouter);
    app.use("/api/observations", observationRouter);
    app.use("/api/check-in", checkInRouter);
    app.use("/api/map", mapRouter);
    app.use("/api/ganga", gangaRouter);

    app.use((_req, _res, next) => {
        next(ApiError.notfound("Route not found"));
    })

    app.use(globalErrorHandler)

    return app;
}

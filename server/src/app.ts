import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { getDbStatus } from "./config/db.js";
import { getEnv } from "./config/env.js";
import { AppError, errorHandler } from "./middleware/errorHandler.js";
import { advisorRouter } from "./routes/advisor.js";
import { authRouter } from "./routes/auth.js";
import { estimatesRouter } from "./routes/estimates.js";
import { inquiriesRouter } from "./routes/inquiries.js";
import { projectsRouter } from "./routes/projects.js";

/** Creates the configured Express application without binding a network port. */
export function createApp() {
  const env = getEnv();
  const allowedOrigins = env.CLIENT_ORIGIN.split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError(403, "Origin not allowed by CORS", "CORS_FORBIDDEN"));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "64kb" }));
  app.use(cookieParser());

  const isTest = env.NODE_ENV === "test";
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many auth requests, please try again later." },
  });
  const inquiryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 15,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many inquiries submitted, please try again later." },
  });
  const advisorLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 40,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many advisor requests, please try again later." },
  });
  const workspaceLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many workspace requests, please try again later." },
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "buildwise-api",
      db: getDbStatus(),
    });
  });

  app.use("/api/auth", authLimiter, authRouter);
  app.use("/api/projects", workspaceLimiter, projectsRouter);
  app.use("/api/estimates", workspaceLimiter, estimatesRouter);
  app.use("/api/inquiries", inquiryLimiter, inquiriesRouter);
  app.use("/api/advisor", advisorLimiter, advisorRouter);

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found", code: "NOT_FOUND" });
  });

  app.use(errorHandler);
  return app;
}

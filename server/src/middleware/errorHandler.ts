import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { getEnv } from "../config/env.js";

/** Application-level HTTP error with deterministic status and error code. */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    statusCode: number,
    message: string,
    code = "APP_ERROR",
    details?: unknown
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/** Centralized Express error handler translating validation, DB, and app errors. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  void _next;
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed",
      code: "VALIDATION_ERROR",
      details: err.flatten(),
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      error: "Invalid resource identifier",
      code: "INVALID_ID",
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      error: err.message,
      code: "VALIDATION_ERROR",
    });
    return;
  }

  const maybeMongo = err as { code?: number };
  if (maybeMongo?.code === 11000) {
    res.status(409).json({
      error: "A record with that value already exists",
      code: "CONFLICT",
    });
    return;
  }

  if (getEnv().NODE_ENV !== "test") {
    console.error("Unhandled server error:", err);
  }

  res.status(500).json({
    error: "Internal server error",
    code: "INTERNAL_ERROR",
  });
};

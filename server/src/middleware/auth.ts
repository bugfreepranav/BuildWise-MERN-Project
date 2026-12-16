import type { CookieOptions, Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import { getEnv } from "../config/env.js";
import { AppError } from "./errorHandler.js";

export interface AuthRequest extends Request {
  userId?: string;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions(): CookieOptions {
  const isProd = getEnv().NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/",
    maxAge: SEVEN_DAYS_MS,
  };
}

/** Signs a 7-day JWT token encoding the user's id as subject. */
export function signAuthToken(userId: string): string {
  return jwt.sign({ sub: userId }, getEnv().JWT_SECRET, {
    expiresIn: "7d",
  });
}

/** Attaches the signed JWT inside an HTTP-only cookie. */
export function setAuthCookie(res: Response, token: string): void {
  res.cookie(getEnv().COOKIE_NAME, token, getCookieOptions());
}

/** Clears the authentication cookie. */
export function clearAuthCookie(res: Response): void {
  const { maxAge: _unused, ...rest } = getCookieOptions();
  void _unused;
  res.clearCookie(getEnv().COOKIE_NAME, rest);
}

/** Verifies the HTTP-only auth cookie and attaches req.userId. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const env = getEnv();
  const token = req.cookies?.[env.COOKIE_NAME] as string | undefined;

  if (!token) {
    next(new AppError(401, "Authentication required", "UNAUTHORIZED"));
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      next(new AppError(401, "Invalid session token", "UNAUTHORIZED"));
      return;
    }
    (req as AuthRequest).userId = payload.sub;
    next();
  } catch {
    next(new AppError(401, "Invalid or expired session", "UNAUTHORIZED"));
  }
};

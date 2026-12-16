import type { RequestHandler } from "express";
import type { ZodType } from "zod";

/** Validates req.body against a Zod schema before passing to the route handler. */
export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      next(err);
    }
  };
}

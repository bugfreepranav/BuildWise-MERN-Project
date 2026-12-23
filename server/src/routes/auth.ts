import { Router } from "express";
import bcrypt from "bcryptjs";
import { loginSchema, registerSchema } from "../../../shared/schemas.js";
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAuthToken,
  type AuthRequest,
} from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { UserModel } from "../models/User.js";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password } = req.body as {
      name: string;
      email: string;
      password: string;
    };

    const existing = await UserModel.findOne({ email }).lean();
    if (existing) {
      next(
        new AppError(409, "An account with that email already exists", "EMAIL_EXISTS")
      );
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await UserModel.create({ name, email, passwordHash });

    const token = signAuthToken(user.id);
    setAuthCookie(res, token);

    res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    if ((err as { code?: number })?.code === 11000) {
      next(
        new AppError(
          409,
          "An account with that email already exists",
          "EMAIL_EXISTS"
        )
      );
      return;
    }
    next(err);
  }
});

authRouter.post("/login", validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    const user = await UserModel.findOne({ email }).select("+passwordHash");
    const valid = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!user || !valid) {
      next(new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS"));
      return;
    }

    const token = signAuthToken(user.id);
    setAuthCookie(res, token);

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const { userId } = req as AuthRequest;
    const user = await UserModel.findById(userId).lean();
    if (!user) {
      next(new AppError(401, "Session user no longer exists", "UNAUTHORIZED"));
      return;
    }

    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
});

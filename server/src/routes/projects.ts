import { Router } from "express";
import mongoose from "mongoose";
import {
  createProjectSchema,
  updateProjectSchema,
} from "../../../shared/schemas.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { EstimateModel } from "../models/Estimate.js";
import { ProjectModel } from "../models/Project.js";

export const projectsRouter = Router();
projectsRouter.use(requireAuth);

function assertObjectId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, "Invalid project id", "INVALID_ID");
  }
}

projectsRouter.get("/", async (req, res, next) => {
  try {
    const { userId } = req as AuthRequest;
    const projects = await ProjectModel.find({ owner: userId })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post(
  "/",
  validateBody(createProjectSchema),
  async (req, res, next) => {
    try {
      const { userId } = req as AuthRequest;
      const project = await ProjectModel.create({
        ...req.body,
        owner: userId,
      });
      res.status(201).json({ project });
    } catch (err) {
      next(err);
    }
  }
);

projectsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id);
    assertObjectId(id);

    const { userId } = req as AuthRequest;
    const project = await ProjectModel.findOne({
      _id: id,
      owner: userId,
    }).lean();

    if (!project) {
      next(new AppError(404, "Project not found", "NOT_FOUND"));
      return;
    }

    res.json({ project });
  } catch (err) {
    next(err);
  }
});

projectsRouter.patch(
  "/:id",
  validateBody(updateProjectSchema),
  async (req, res, next) => {
    try {
      const id = String(req.params.id);
      assertObjectId(id);

      const { userId } = req as AuthRequest;
      const project = await ProjectModel.findOneAndUpdate(
        { _id: id, owner: userId },
        { $set: req.body },
        { returnDocument: "after", runValidators: true }
      ).lean();

      if (!project) {
        next(new AppError(404, "Project not found", "NOT_FOUND"));
        return;
      }

      res.json({ project });
    } catch (err) {
      next(err);
    }
  }
);

projectsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id);
    assertObjectId(id);

    const { userId } = req as AuthRequest;
    const deleted = await ProjectModel.findOneAndDelete({
      _id: id,
      owner: userId,
    }).lean();

    if (!deleted) {
      next(new AppError(404, "Project not found", "NOT_FOUND"));
      return;
    }

    // Preserve historical estimates even if their parent project folder is deleted.
    await EstimateModel.updateMany(
      { owner: userId, project: id },
      { $set: { project: null } }
    );

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

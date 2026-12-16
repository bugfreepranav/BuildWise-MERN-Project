import { Router } from "express";
import mongoose from "mongoose";
import { calculateEstimate, type EstimateInput } from "../../../shared/estimator.js";
import { createEstimateSchema } from "../../../shared/schemas.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { EstimateModel } from "../models/Estimate.js";
import { ProjectModel } from "../models/Project.js";

export const estimatesRouter = Router();
estimatesRouter.use(requireAuth);

estimatesRouter.get("/", async (req, res, next) => {
  try {
    const { userId } = req as AuthRequest;
    const filter: Record<string, unknown> = { owner: userId };

    if (typeof req.query.projectId === "string" && req.query.projectId) {
      if (!mongoose.isValidObjectId(req.query.projectId)) {
        next(new AppError(400, "Invalid projectId filter", "INVALID_ID"));
        return;
      }
      filter.project = req.query.projectId;
    }

    const estimates = await EstimateModel.find(filter)
      .populate("project", "name constructionType")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ estimates });
  } catch (err) {
    next(err);
  }
});

estimatesRouter.post(
  "/",
  validateBody(createEstimateSchema),
  async (req, res, next) => {
    try {
      const { userId } = req as AuthRequest;
      const { label, projectId, input } = req.body as {
        label?: string;
        projectId?: string;
        input: EstimateInput;
      };

      if (projectId) {
        if (!mongoose.isValidObjectId(projectId)) {
          next(new AppError(400, "Invalid projectId", "INVALID_ID"));
          return;
        }
        const ownsProject = await ProjectModel.exists({
          _id: projectId,
          owner: userId,
        });
        if (!ownsProject) {
          next(new AppError(404, "Target project not found", "NOT_FOUND"));
          return;
        }
      }

      // Always recompute cost, materials, and BOQ server-side to prevent tampering.
      const result = calculateEstimate(input);
      const resolvedLabel =
        label?.trim() ||
        `${input.area.toLocaleString("en-IN")} sq.ft · ${input.floors}F ${input.type} (${input.quality})`;

      const estimate = await EstimateModel.create({
        owner: userId,
        project: projectId ?? null,
        label: resolvedLabel,
        rateVersion: "v1",
        input,
        result,
      });

      res.status(201).json({ estimate });
    } catch (err) {
      next(err);
    }
  }
);

estimatesRouter.get("/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) {
      next(new AppError(400, "Invalid estimate id", "INVALID_ID"));
      return;
    }

    const { userId } = req as AuthRequest;
    const estimate = await EstimateModel.findOne({
      _id: id,
      owner: userId,
    })
      .populate("project", "name constructionType")
      .lean();

    if (!estimate) {
      next(new AppError(404, "Estimate not found", "NOT_FOUND"));
      return;
    }

    res.json({ estimate });
  } catch (err) {
    next(err);
  }
});

estimatesRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) {
      next(new AppError(400, "Invalid estimate id", "INVALID_ID"));
      return;
    }

    const { userId } = req as AuthRequest;
    const deleted = await EstimateModel.findOneAndDelete({
      _id: id,
      owner: userId,
    }).lean();

    if (!deleted) {
      next(new AppError(404, "Estimate not found", "NOT_FOUND"));
      return;
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

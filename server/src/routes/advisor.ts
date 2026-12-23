import { Router } from "express";
import {
  analyzeEstimateBudget,
  parseProjectBrief,
  type ParsedProjectBrief,
} from "../../../shared/advisor.js";
import { calculateEstimate, type EstimateInput } from "../../../shared/estimator.js";
import {
  advisorRequestSchema,
  type AdvisorRequestInput,
} from "../../../shared/schemas.js";
import { validateBody } from "../middleware/validate.js";
import { generateAdvisorNarrative } from "../services/llmAdvisor.js";

export const advisorRouter = Router();

advisorRouter.post(
  "/analyze",
  validateBody(advisorRequestSchema),
  async (req, res, next) => {
    try {
      const { brief, input, targetBudgetInr } =
        req.body as AdvisorRequestInput;

      // Only expose parsedBrief when it actually drove the estimate inputs.
      const parsedBrief: ParsedProjectBrief | null =
        !input && brief ? parseProjectBrief(brief) : null;

      const resolvedInput: EstimateInput = input ?? parsedBrief!.input;
      const resolvedTargetBudget =
        targetBudgetInr ?? parsedBrief?.targetBudgetInr;

      const estimate = calculateEstimate(resolvedInput);
      const advisory = analyzeEstimateBudget(
        resolvedInput,
        resolvedTargetBudget,
        estimate
      );

      const narrative = await generateAdvisorNarrative({
        brief,
        estimate,
        advisory,
      });

      res.json({
        mode: narrative ? "ai+deterministic" : "deterministic",
        parsedBrief,
        estimate,
        advisory,
        narrative,
      });
    } catch (err) {
      next(err);
    }
  }
);

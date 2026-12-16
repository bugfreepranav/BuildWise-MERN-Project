import { Router } from "express";
import { contactSchema } from "../../../shared/schemas.js";
import { validateBody } from "../middleware/validate.js";
import { InquiryModel } from "../models/Inquiry.js";

export const inquiriesRouter = Router();

inquiriesRouter.post("/", validateBody(contactSchema), async (req, res, next) => {
  try {
    const inquiry = await InquiryModel.create(req.body);
    res.status(201).json({
      inquiry: {
        id: inquiry.id,
        name: inquiry.name,
        email: inquiry.email,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

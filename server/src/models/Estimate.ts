import mongoose, { type InferSchemaType } from "mongoose";

const estimateSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
      index: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    rateVersion: {
      type: String,
      required: true,
      default: "v1",
    },
    input: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    result: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

export type EstimateDoc = InferSchemaType<typeof estimateSchema>;

export const EstimateModel = mongoose.model("Estimate", estimateSchema);

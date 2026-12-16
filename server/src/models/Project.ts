import mongoose, { type InferSchemaType } from "mongoose";
import { CONSTRUCTION_TYPES } from "../../../shared/domain.js";

const projectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },
    constructionType: {
      type: String,
      enum: CONSTRUCTION_TYPES,
      default: "Residential",
    },
  },
  { timestamps: true }
);

export type ProjectDoc = InferSchemaType<typeof projectSchema>;

export const ProjectModel = mongoose.model("Project", projectSchema);

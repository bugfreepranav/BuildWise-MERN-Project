import { z } from "zod";
import {
  CONSTRUCTION_TYPES,
  LOCATION_TIERS,
  QUALITY_TYPES,
} from "./domain.js";

export const calculatorSchema = z.object({
  area: z
    .number({
      error: "Please enter a valid built-up area in sq.ft.",
    })
    .finite("Area must be a finite number.")
    .positive("Area must be greater than 0 sq.ft.")
    .max(1_000_000, "Area cannot exceed 1,000,000 sq.ft."),
  type: z.enum(CONSTRUCTION_TYPES),
  quality: z.enum(QUALITY_TYPES),
  locationTier: z.enum(LOCATION_TIERS),
  floors: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  includeContingency: z.boolean(),
  customRatePerSqft: z
    .number({
      error: "Custom rate must be a valid number.",
    })
    .finite("Custom rate must be finite.")
    .min(500, "Custom rate must be at least ₹500/sq.ft.")
    .max(50_000, "Custom rate cannot exceed ₹50,000/sq.ft.")
    .optional(),
});

export type CalculatorFormValues = z.infer<typeof calculatorSchema>;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Please enter a valid phone number."),
  message: z
    .string()
    .trim()
    .min(10, "Please describe your project in at least 10 characters.")
    .max(2000, "Message cannot exceed 2000 characters."),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name cannot exceed 80 characters."),
  email: z.string().trim().toLowerCase().email("Please enter a valid email."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password cannot exceed 128 characters."),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email."),
  password: z.string().min(1, "Password is required."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(120, "Project name cannot exceed 120 characters."),
  location: z
    .string()
    .trim()
    .max(120, "Location cannot exceed 120 characters.")
    .optional()
    .default(""),
  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters.")
    .optional()
    .default(""),
  constructionType: z.enum(CONSTRUCTION_TYPES).default("Residential"),
});

// Explicit partial fields (no .default()) so PATCH never overwrites omitted project fields.
export const updateProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must be at least 2 characters.")
      .max(120, "Project name cannot exceed 120 characters.")
      .optional(),
    location: z
      .string()
      .trim()
      .max(120, "Location cannot exceed 120 characters.")
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters.")
      .optional(),
    constructionType: z.enum(CONSTRUCTION_TYPES).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Provide at least one field to update.",
  });

export const createEstimateSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Label cannot be empty.")
    .max(140, "Label cannot exceed 140 characters.")
    .optional(),
  projectId: z.string().trim().min(1).optional(),
  input: calculatorSchema,
});

export const advisorRequestSchema = z
  .object({
    brief: z
      .string()
      .trim()
      .min(5, "Please describe your project in at least 5 characters.")
      .max(600, "Project brief cannot exceed 600 characters.")
      .optional(),
    input: calculatorSchema.optional(),
    targetBudgetInr: z
      .number({ error: "Target budget must be a valid number." })
      .finite("Target budget must be finite.")
      .positive("Target budget must be greater than 0.")
      .max(1_000_000_000, "Target budget exceeds maximum limit.")
      .optional(),
  })
  .refine((v) => Boolean(v.brief || v.input), {
    message: "Provide either a project brief or calculator parameters.",
  });

export type AdvisorRequestInput = z.infer<typeof advisorRequestSchema>;

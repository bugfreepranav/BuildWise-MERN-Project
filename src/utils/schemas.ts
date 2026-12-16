import { z } from "zod";
import {
  CONSTRUCTION_TYPES,
  LOCATION_TIERS,
  QUALITY_TYPES,
} from "./constants";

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

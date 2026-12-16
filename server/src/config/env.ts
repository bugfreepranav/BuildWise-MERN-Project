import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().min(1).optional(),
  JWT_SECRET: z.string().optional(),
  CLIENT_ORIGIN: z.string().min(1).default("http://localhost:5173"),
  COOKIE_NAME: z.string().min(1).default("buildwise_token"),
  GEMINI_API_KEY: z.string().trim().optional(),
  GEMINI_MODEL: z.string().trim().default("gemini-2.5-flash"),
});

export interface AppEnv {
  NODE_ENV: "development" | "test" | "production";
  PORT: number;
  MONGODB_URI: string;
  JWT_SECRET: string;
  CLIENT_ORIGIN: string;
  COOKIE_NAME: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL: string;
}

const DEV_FALLBACK_SECRET =
  "dev-only-buildwise-secret-do-not-use-in-production-32";

/** Validates and returns runtime environment configuration. */
export function getEnv(): AppEnv {
  const parsed = envSchema.parse(process.env);
  const isProd = parsed.NODE_ENV === "production";

  if (isProd) {
    if (!parsed.MONGODB_URI) {
      throw new Error("MONGODB_URI is required in production.");
    }
    if (!parsed.JWT_SECRET || parsed.JWT_SECRET.length < 32) {
      throw new Error(
        "JWT_SECRET must be at least 32 characters in production."
      );
    }
  }

  return {
    NODE_ENV: parsed.NODE_ENV,
    PORT: parsed.PORT,
    MONGODB_URI:
      parsed.MONGODB_URI ?? "mongodb://127.0.0.1:27017/buildwise",
    JWT_SECRET: parsed.JWT_SECRET ?? DEV_FALLBACK_SECRET,
    CLIENT_ORIGIN: parsed.CLIENT_ORIGIN,
    COOKIE_NAME: parsed.COOKIE_NAME,
    ...(parsed.GEMINI_API_KEY ? { GEMINI_API_KEY: parsed.GEMINI_API_KEY } : {}),
    GEMINI_MODEL: parsed.GEMINI_MODEL,
  };
}

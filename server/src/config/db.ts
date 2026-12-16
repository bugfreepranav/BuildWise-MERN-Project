import mongoose from "mongoose";

const READY_STATES: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/** Connects Mongoose to the configured MongoDB URI. */
export async function connectDatabase(uri: string): Promise<void> {
  await mongoose.connect(uri);
}

/** Disconnects Mongoose cleanly. */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}

/** Returns human-readable Mongoose connection state for health checks. */
export function getDbStatus(): string {
  return READY_STATES[mongoose.connection.readyState] ?? "unknown";
}

type LogLevel = "info" | "warn" | "error" | "debug";

/**
 * Structured JSON logging helper (OpsFoundation).
 * Emits one JSON line with ts, level, message, plus optional meta (e.g. requestId, error).
 * Never throws — logging failures must not take down request paths (NFR1.8).
 */
export function log(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  try {
    const entry = {
      ts: new Date().toISOString(),
      level,
      message,
      ...meta,
    };
    const line = JSON.stringify(entry);
    if (level === "error") {
      console.error(line);
    } else if (level === "warn") {
      console.warn(line);
    } else {
      console.log(line);
    }
  } catch {
    // Swallow — never rethrow from the logging helper.
  }
}

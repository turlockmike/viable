/**
 * Log level type
 */
export type LogLevel = "debug" | "info" | "warn" | "error";

/**
 * Logger interface
 */
export interface Logger {
  /**
   * Log an info message
   * @param msg - The message to log
   * @param data - Optional data to include in the log
   */
  info(msg: string, data?: unknown): void;

  /**
   * Log a warning message
   * @param msg - The message to log
   * @param data - Optional data to include in the log
   */
  warn(msg: string, data?: unknown): void;

  /**
   * Log an error message
   * @param msg - The message to log
   * @param data - Optional data to include in the log
   */
  error(msg: string, data?: unknown): void;

  /**
   * Log a debug message
   * @param msg - The message to log
   * @param data - Optional data to include in the log
   */
  debug(msg: string, data?: unknown): void;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/**
 * Create a logger instance
 * @param name - The logger name
 * @param level - The minimum log level (default: "info")
 * @returns A logger instance
 */
export function createLogger(name: string, level: LogLevel = "info"): Logger {
  const threshold = LOG_LEVELS[level];

  function formatMessage(logLevel: LogLevel, msg: string, data?: unknown): string {
    const timestamp = new Date().toISOString();
    const levelUpper = logLevel.toUpperCase();
    const dataStr = data !== undefined ? ` ${JSON.stringify(data)}` : "";
    return `[${timestamp}] [${levelUpper}] [${name}] ${msg}${dataStr}`;
  }

  function shouldLog(logLevel: LogLevel): boolean {
    return LOG_LEVELS[logLevel] >= threshold;
  }

  return {
    debug(msg: string, data?: unknown): void {
      if (shouldLog("debug")) {
        console.log(formatMessage("debug", msg, data));
      }
    },

    info(msg: string, data?: unknown): void {
      if (shouldLog("info")) {
        console.log(formatMessage("info", msg, data));
      }
    },

    warn(msg: string, data?: unknown): void {
      if (shouldLog("warn")) {
        console.warn(formatMessage("warn", msg, data));
      }
    },

    error(msg: string, data?: unknown): void {
      if (shouldLog("error")) {
        console.error(formatMessage("error", msg, data));
      }
    },
  };
}

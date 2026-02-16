/**
 * Application configuration interface
 */
export interface AppConfig {
  /** Application name */
  appName: string;
  /** Application port number */
  appPort: number;
  /** Path to VSM tasks directory */
  vsmTasksDir: string;
  /** Path to VSM inbox directory */
  vsmInboxDir: string;
  /** Logging level */
  logLevel: string;
}

/**
 * Get the application configuration, reading from environment variables with sensible defaults
 * @returns The application configuration object
 * @throws Error if APP_PORT is not a valid number
 */
export function getConfig(): AppConfig {
  const appName = process.env.APP_NAME || "Viable Dashboard";
  const vsmTasksDir = process.env.VSM_TASKS_DIR || "../vsm/tasks";
  const vsmInboxDir = process.env.VSM_INBOX_DIR || "../vsm/inbox";
  const logLevel = process.env.LOG_LEVEL || "info";

  const portStr = process.env.APP_PORT;
  let appPort: number;

  if (portStr === undefined || portStr === "") {
    appPort = 3000;
  } else {
    appPort = Number(portStr);
    if (Number.isNaN(appPort)) {
      throw new Error(`APP_PORT must be a valid number, got: "${portStr}"`);
    }
  }

  return {
    appName,
    appPort,
    vsmTasksDir,
    vsmInboxDir,
    logLevel,
  };
}

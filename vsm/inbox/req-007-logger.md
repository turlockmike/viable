# Request: Logger Module

Create a simple structured logger (no external dependencies):

1. `createLogger(name: string)` — returns a logger instance
2. Logger methods: `info(msg, data?)`, `warn(msg, data?)`, `error(msg, data?)`, `debug(msg, data?)`
3. Output format: `[TIMESTAMP] [LEVEL] [name] message {data}` (JSON for data)
4. Only log messages at or above the current log level (debug < info < warn < error)
5. Default log level: "info" (should be configurable via parameter)

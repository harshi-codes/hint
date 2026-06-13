export interface LogContext {
  traceId?: string;
  method?: string;
  route?: string;
  statusCode?: number;
  error?: any;
  [key: string]: any;
}

function log(level: "info" | "warn" | "error" | "debug", message: string, context?: LogContext) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  };

  // Stringify error if present
  if (context?.error) {
    if (context.error instanceof Error) {
      logEntry.error = {
        message: context.error.message,
        stack: context.error.stack,
        name: context.error.name,
      };
    } else {
      logEntry.error = context.error;
    }
  }

  // Output to appropriate console stream
  if (level === "error") {
    console.error(JSON.stringify(logEntry));
  } else if (level === "warn") {
    console.warn(JSON.stringify(logEntry));
  } else {
    console.log(JSON.stringify(logEntry));
  }
}

export const logger = {
  info: (message: string, context?: LogContext) => log("info", message, context),
  warn: (message: string, context?: LogContext) => log("warn", message, context),
  error: (message: string, context?: LogContext) => log("error", message, context),
  debug: (message: string, context?: LogContext) => log("debug", message, context),
};

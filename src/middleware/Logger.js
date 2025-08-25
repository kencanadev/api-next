const winston = require("winston");
const fs = require("fs");
const path = require("path");
const moment = require("moment");
const { v4: uuidv4 } = require("uuid");
const UAParser = require("ua-parser-js");

const logDir = path.join(__dirname, "logs");
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp({ format: "DD-MM-YYYY HH:mm:ss" }),
    winston.format.json()
  ),
  transports: [
    // File log dalam format JSON
    new winston.transports.File({
      filename: path.join(logDir, `${moment().format("DD-MM-YYYY")}.log`),
    }),
    // Console log dengan format sederhana
    new winston.transports.Console({
      format: winston.format.printf(({ timestamp, message, ...logData }) => {
        if (
          message === "Request-Response" ||
          message === "Request-Response Error"
        ) {
          return `log req ke PATH ${logData.path} ${timestamp} ${logData.ip}`;
        }
        return ""; // Jangan tampilkan log lain di console
      }),
    }),
  ],
});

// Sanitasi data sensitif
const sanitizeData = (data) => {
  if (!data || typeof data !== "object") return data;
  const sanitized = { ...data };
  const sensitiveKeys = ["password", "token", "secret"];
  Object.keys(sanitized).forEach((key) => {
    if (
      sensitiveKeys.some((sensitive) => key.toLowerCase().includes(sensitive))
    ) {
      sanitized[key] = "[REDACTED]";
    }
  });
  return sanitized;
};

const loggerRequest = (req, res, next) => {
  if (req.path === "/logs/files" || req.path.startsWith("/logs/")) {
    return next();
  }

  const startTime = Date.now();
  const requestId = uuidv4();
  const formattedDateTime = moment().format("DD-MM-YYYY HH:mm:ss");

  // Parsing User-Agent
  const parser = new UAParser(req.headers["user-agent"] || "");
  const ua = parser.getResult();

  // Data log
  const logData = {
    timestamp: formattedDateTime,
    requestId,
    method: req.method,
    path: req.path,
    ip: req.ip,
    headers: {
      userAgent: req.headers["user-agent"],
      contentType: req.headers["content-type"],
      authorization: req.headers["authorization"] ? "[REDACTED]" : undefined,
    },
    userAgent: {
      browser: ua.browser.name,
      version: ua.browser.version,
      os: ua.os.name,
      osVersion: ua.os.version,
      device: ua.device.model,
    },
    env: process.env.APP_ENV || "development",
  };
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    logData.body = sanitizeData(req.body);
  }
  if (req.method === "GET" && Object.keys(req.query).length > 0) {
    logData.query = sanitizeData(req.query);
  }

  res.on("finish", () => {
    const responseSize = res.get("Content-Length") || 0;
    logData.status = res.statusCode;
    logData.duration = `${Date.now() - startTime}ms`;
    logData.responseSize = `${responseSize} bytes`;
    if (res.statusCode >= 400) {
      logger.error("Request-Response", logData);
    } else {
      logger.info("Request-Response", logData);
    }
  });

  res.on("error", (err) => {
    logData.status = res.statusCode || 500;
    logData.error = err.message;
    logData.errorStack = err.stack;
    logData.duration = `${Date.now() - startTime}ms`;
    logger.error("Request-Response Error", logData);
  });

  next();
};

module.exports = loggerRequest;

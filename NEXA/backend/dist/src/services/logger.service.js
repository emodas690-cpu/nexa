"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logRequest = logRequest;
exports.logError = logError;
exports.logInfo = logInfo;
exports.logAIResponse = logAIResponse;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const winston_1 = require("winston");
const winston_daily_rotate_file_1 = __importDefault(require("winston-daily-rotate-file"));
const env = process.env.NODE_ENV || 'development';
const logRoot = path_1.default.join(process.cwd(), 'logs');
const logDirs = [logRoot, path_1.default.join(logRoot, 'errors'), path_1.default.join(logRoot, 'requests'), path_1.default.join(logRoot, 'ai')];
for (const dir of logDirs) {
    if (!fs_1.default.existsSync(dir)) {
        fs_1.default.mkdirSync(dir, { recursive: true });
    }
}
const commonFormat = winston_1.format.combine(winston_1.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston_1.format.errors({ stack: true }), winston_1.format.splat(), winston_1.format.json());
const consoleFormat = winston_1.format.combine(winston_1.format.colorize(), winston_1.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston_1.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    const metaString = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} ${level}: ${message}${stack ? `\n${stack}` : ''}${metaString}`;
}));
function createDailyRotateLogger(filename, dirname, level) {
    return new winston_daily_rotate_file_1.default({
        dirname,
        filename,
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxFiles: '14d',
        level,
        format: commonFormat
    });
}
const errorTransport = createDailyRotateLogger('error-%DATE%.log', path_1.default.join(logRoot, 'errors'), 'error');
const requestTransport = createDailyRotateLogger('request-%DATE%.log', path_1.default.join(logRoot, 'requests'), 'info');
const aiTransport = createDailyRotateLogger('ai-response-%DATE%.log', path_1.default.join(logRoot, 'ai'), 'info');
const consoleTransport = new winston_1.transports.Console({ format: consoleFormat });
const logger = (0, winston_1.createLogger)({
    level: env === 'production' ? 'info' : 'debug',
    format: commonFormat,
    transports: [errorTransport]
});
const requestLogger = (0, winston_1.createLogger)({
    level: 'info',
    format: commonFormat,
    transports: [requestTransport]
});
const aiLogger = (0, winston_1.createLogger)({
    level: 'info',
    format: commonFormat,
    transports: [aiTransport]
});
if (env !== 'production') {
    logger.add(consoleTransport);
    requestLogger.add(consoleTransport);
    aiLogger.add(consoleTransport);
}
else {
    logger.add(new winston_1.transports.Console({ format: winston_1.format.combine(winston_1.format.timestamp(), winston_1.format.printf(({ timestamp, level, message, stack }) => `${timestamp} ${level}: ${message}${stack ? `\n${stack}` : ''}`)) }));
    requestLogger.add(new winston_1.transports.Console({ format: winston_1.format.combine(winston_1.format.timestamp(), winston_1.format.printf(({ timestamp, level, message, ...meta }) => `${timestamp} ${level}: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`)) }));
    aiLogger.add(new winston_1.transports.Console({ format: winston_1.format.combine(winston_1.format.timestamp(), winston_1.format.printf(({ timestamp, level, message, ...meta }) => `${timestamp} ${level}: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`)) }));
}
function logRequest(req, res, startTime) {
    const durationMs = Date.now() - startTime;
    requestLogger.info('request', {
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        userId: req.userId || null,
        businessId: req.businessId || null
    });
}
function logError(message, meta = {}) {
    logger.error(message, meta);
}
function logInfo(message, meta = {}) {
    logger.info(message, meta);
}
function logAIResponse(meta) {
    aiLogger.info('ai-response', meta);
}
exports.default = logger;

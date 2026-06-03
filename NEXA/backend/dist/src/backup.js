"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listBackups = listBackups;
exports.performBackup = performBackup;
const node_cron_1 = __importDefault(require("node-cron"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const backupDir = path_1.default.join(process.cwd(), 'backups');
if (!fs_1.default.existsSync(backupDir)) {
    fs_1.default.mkdirSync(backupDir, { recursive: true });
}
function resolveDatabasePath() {
    const rawPath = process.env.DATABASE_URL || 'file:dev.db';
    const dbPath = rawPath.startsWith('file:') ? rawPath.replace('file:', '') : rawPath;
    return path_1.default.isAbsolute(dbPath) ? dbPath : path_1.default.join(process.cwd(), dbPath);
}
function cleanupOldBackups() {
    const files = fs_1.default.readdirSync(backupDir);
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    files.forEach((file) => {
        const filePath = path_1.default.join(backupDir, file);
        const stats = fs_1.default.statSync(filePath);
        if (now - stats.mtimeMs > sevenDaysMs) {
            fs_1.default.unlinkSync(filePath);
            console.log(`[Backup] Removed old backup: ${file}`);
        }
    });
}
function listBackups() {
    const files = fs_1.default.readdirSync(backupDir)
        .filter((file) => file.endsWith('.db'))
        .map((file) => {
        const filePath = path_1.default.join(backupDir, file);
        const stats = fs_1.default.statSync(filePath);
        return {
            fileName: file,
            path: filePath,
            size: stats.size,
            modifiedAt: stats.mtime.toISOString()
        };
    })
        .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());
    return files;
}
function performBackup() {
    const dbPath = resolveDatabasePath();
    if (!fs_1.default.existsSync(dbPath)) {
        throw new Error(`Database file not found at ${dbPath}`);
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path_1.default.join(backupDir, `nexa-${timestamp}.db`);
    fs_1.default.copyFileSync(dbPath, backupPath);
    cleanupOldBackups();
    return backupPath;
}
if (process.env.NODE_ENV !== 'test') {
    node_cron_1.default.schedule('0 2 * * *', () => {
        try {
            const backupPath = performBackup();
            console.log(`[Backup] Database backed up to ${backupPath}`);
        }
        catch (error) {
            console.error('[Backup] Error creating backup:', error);
        }
    });
    console.log('[Backup] Scheduler initialized. Daily backup scheduled at 2 AM.');
}
else {
    console.log('[Backup] Scheduler disabled in test mode.');
}

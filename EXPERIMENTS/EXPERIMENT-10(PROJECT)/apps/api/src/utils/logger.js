/**
 * Simple logger utility for ASTRAM API
 */
const logger = {
  info: (msg, meta) => {
    console.log(`[ASTRAM:INFO] [${new Date().toISOString()}] ${msg}`, meta ? meta : '');
  },
  warn: (msg, meta) => {
    console.warn(`[ASTRAM:WARN] [${new Date().toISOString()}] ${msg}`, meta ? meta : '');
  },
  error: (msg, err) => {
    console.error(`[ASTRAM:ERROR] [${new Date().toISOString()}] ${msg}`, err ? err : '');
  }
};

module.exports = logger;

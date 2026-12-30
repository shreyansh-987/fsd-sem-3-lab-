const path = require('path');

/**
 * Lightweight Security Headers Middleware
 */
function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  res.removeHeader('X-Powered-By');
  next();
}

/**
 * Validates identifier strings (fileId, reportId, taskId) to prevent injection
 */
function isValidId(id) {
  if (!id || typeof id !== 'string') return false;
  // Standard alphanumeric + underscores + hyphens format: e.g. file_12345_abcde
  return /^[a-zA-Z0-9_\-]+$/.test(id) && id.length <= 128;
}

/**
 * Validates column names against path traversal or command injection patterns
 */
function sanitizeColumnName(colName) {
  if (!colName || typeof colName !== 'string') return '';
  return colName.replace(/[<>'"`;\\]/g, '').trim();
}

/**
 * Prevents directory traversal on file paths
 */
function safeFilePath(baseDir, filename) {
  const safeBase = path.resolve(baseDir);
  const safeFilename = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const targetPath = path.resolve(safeBase, safeFilename);

  if (!targetPath.startsWith(safeBase)) {
    throw new Error('Access denied: Illegal path traversal detected.');
  }

  return { targetPath, safeFilename };
}

module.exports = {
  securityHeaders,
  isValidId,
  sanitizeColumnName,
  safeFilePath
};

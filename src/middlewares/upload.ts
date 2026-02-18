import multer from 'multer';
import path from 'path';
import os from 'os';

/**
 * Upload middleware configuration
 * 
 * Memory storage for files < 50MB (faster processing)
 * For very large files, consider using disk storage
 */

// Memory storage - suitable for most use cases
export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit for memory storage
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only .txt files are allowed'));
    }
  },
});

// Disk storage - for very large files (100MB+)
// Files are stored temporarily and can be streamed
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, os.tmpdir());
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `election-upload-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

export const uploadMiddlewareDisk = multer({
  storage: diskStorage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit for disk storage
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only .txt files are allowed'));
    }
  },
});

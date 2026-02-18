import { Router } from 'express';
import { uploadMiddleware } from '../../middlewares/upload';
import { uploadFile, uploadText, clearData } from './upload.controller';

const router = Router();

/**
 * POST /api/upload
 * Upload and process an election results file
 */
router.post('/', uploadMiddleware.single('file'), uploadFile);

/**
 * POST /api/upload/text
 * Upload election results as raw text in the request body
 */
router.post('/text', uploadText);

/**
 * DELETE /api/upload/clear
 * Clear all election data (for testing purposes)
 */
router.delete('/clear', clearData);

export default router;

import { Router } from 'express';
import { getResults } from './results.controller';

const router = Router();

/**
 * GET /api/results
 * Get aggregated national-level election results
 */
router.get('/', getResults);

export default router;

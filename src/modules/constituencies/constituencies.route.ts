import { Router } from 'express';
import { getConstituencies, getConstituency } from './constituencies.controller';

const router = Router();

/**
 * GET /api/constituencies
 * Get all constituencies with their results (paginated)
 * Query params:
 *   - search: Filter constituencies by name
 *   - page: Page number (default: 1)
 */
router.get('/', getConstituencies);

/**
 * GET /api/constituencies/:identifier
 * Get a single constituency by ID or name
 */
router.get('/:identifier', getConstituency);

export default router;

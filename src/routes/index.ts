import { Router } from 'express';
import { constituenciesRouter } from '../modules/constituencies';
import { resultsRouter } from '../modules/results';
import { uploadRouter } from '../modules/upload';

const router = Router();

// Mount module routes
router.use('/constituencies', constituenciesRouter);
router.use('/results', resultsRouter);
router.use('/upload', uploadRouter);

export default router;

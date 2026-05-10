import { Router } from 'express';
import { uploadMedia } from '../../controllers/upload.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { uploadMiddleware } from '../../middleware/upload.middleware';

export const uploadRouter = Router();

uploadRouter.post('/media', authenticate(), uploadMiddleware.single('file'), uploadMedia);

import { Router } from 'express';
import { universalSearch } from '../../controllers/search.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const searchRouter = Router();

searchRouter.get('/', authenticate(false), universalSearch);

import { Router } from 'express';
import { getCampusLeaderboard } from '../../controllers/leaderboard.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const leaderboardRouter = Router();

leaderboardRouter.use(authenticate(true));

leaderboardRouter.get('/', getCampusLeaderboard);

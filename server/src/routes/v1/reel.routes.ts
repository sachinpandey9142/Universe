import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createReelSchema, reelCommentSchema, reelFollowSchema, reelReportSchema, reelShareSchema, reelViewSchema } from '../../validators/reel.validators';
import {
  getReelsFeed,
  createReel,
  getReel,
  viewReel,
  likeReel,
  saveReel,
  shareReel,
  createReelComment,
  getReelComments,
  followCreator,
  reportReel,
  getCreatorAnalytics,
  getTrendingCreators,
} from '../../controllers/reel.controller';

export const reelRouter = Router();

reelRouter.get('/', authenticate(true), getReelsFeed);
reelRouter.get('/trending-creators', authenticate(true), getTrendingCreators);
reelRouter.get('/creator/:creatorId/analytics', authenticate(), getCreatorAnalytics);
reelRouter.get('/:id', authenticate(true), getReel);
reelRouter.get('/:id/comments', authenticate(true), getReelComments);
reelRouter.post('/', authenticate(), validate(createReelSchema), createReel);
reelRouter.post('/:id/view', authenticate(), validate(reelViewSchema), viewReel);
reelRouter.post('/:id/like', authenticate(), likeReel);
reelRouter.post('/:id/save', authenticate(), saveReel);
reelRouter.post('/:id/share', authenticate(), validate(reelShareSchema), shareReel);
reelRouter.post('/:id/comments', authenticate(), validate(reelCommentSchema), createReelComment);
reelRouter.post('/:id/follow', authenticate(), validate(reelFollowSchema), followCreator);
reelRouter.post('/:id/report', authenticate(), validate(reelReportSchema), reportReel);

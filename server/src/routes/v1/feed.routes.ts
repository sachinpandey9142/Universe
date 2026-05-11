import { Router } from 'express';
import { createComment, createPost, feed, trendingFoodPlaces, trendingHostels, universities, hypePost, savePost, getRecommendations } from '../../controllers/feed.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createCommentSchema, createPostSchema } from '../../validators/content.validators';

export const feedRouter = Router();

feedRouter.get('/', feed);
feedRouter.get('/recommendations', authenticate(), getRecommendations);
feedRouter.get('/trending-hostels', trendingHostels);
feedRouter.get('/trending-food-places', trendingFoodPlaces);
feedRouter.get('/universities', universities);
feedRouter.post('/create-post', authenticate(), validate(createPostSchema), createPost);
feedRouter.post('/create-comment', authenticate(), validate(createCommentSchema), createComment);
feedRouter.post('/:postId/hype', authenticate(), hypePost);
feedRouter.post('/:postId/save', authenticate(), savePost);

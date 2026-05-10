import { Router } from 'express';
import { authRouter } from './auth.routes';
import { feedRouter } from './feed.routes';
import { communityRouter } from './community.routes';
import { profileRouter } from './profile.routes';
import { alertsRouter } from './alerts.routes';
import { uploadRouter } from './upload.routes';
import { healthRouter } from './health.routes';

export const v1Router = Router();

v1Router.use('/health', healthRouter);
v1Router.use('/auth', authRouter);
v1Router.use('/feed', feedRouter);
v1Router.use('/community', communityRouter);
v1Router.use('/profile', profileRouter);
v1Router.use('/alerts', alertsRouter);
v1Router.use('/uploads', uploadRouter);

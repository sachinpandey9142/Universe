import { Router } from 'express';
import { forgotPassword, googleAuth, login, logout, refresh, signup, verifyOtp, me } from '../../controllers/auth.controller';
import { authRateLimit } from '../../middleware/rateLimit.middleware';
import { validate } from '../../middleware/validate.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { forgotPasswordSchema, loginSchema, refreshSchema, signupSchema } from '../../validators/auth.validators';

export const authRouter = Router();

authRouter.post('/signup', authRateLimit, validate(signupSchema), signup);
authRouter.post('/login', authRateLimit, validate(loginSchema), login);
authRouter.post('/refresh', authRateLimit, validate(refreshSchema), refresh);
authRouter.get('/me', authenticate(), me);
authRouter.post('/logout', logout);
authRouter.post('/verify-otp', verifyOtp);
authRouter.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
authRouter.post('/google', googleAuth);

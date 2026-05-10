import { z } from 'zod';

export const signupSchema = z.object({
  body: z.object({
    username: z.string().min(3).max(24),
    fullName: z.string().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8).max(128),
    universityCode: z.string().min(2).max(16),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(128),
  }),
});

export const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(10) }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({ email: z.string().email() }),
});

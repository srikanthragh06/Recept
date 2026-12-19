import { z } from "zod";

// what the frontend sends to finish a Google login
export const googleCallbackSchema = z.object({
    code: z.string().min(1),
    verifier: z.string().min(1),
});

// the logged-in user, as /auth/me returns it
export const userSchema = z.object({
    id: z.string(),
    email: z.string(),
    name: z.string().nullable(),
    avatarUrl: z.string().nullable(),
});

export type GoogleCallbackInput = z.infer<typeof googleCallbackSchema>;
export type User = z.infer<typeof userSchema>;

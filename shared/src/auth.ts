import { z } from "zod";

export const googleCallbackSchema = z.object({
    code: z.string().min(1),
    verifier: z.string().min(1),
});

export const userSchema = z.object({
    id: z.string(),
    email: z.string(),
    name: z.string().nullable(),
    avatarUrl: z.string().nullable(),
});

export type GoogleCallbackInput = z.infer<typeof googleCallbackSchema>;
export type User = z.infer<typeof userSchema>;

import { z } from "zod";

// every environment variable the backend reads; startup fails if a required one is missing
const envSchema = z.object({
    NODE_ENV: z.string().optional(),
    DATABASE_URL: z.string().min(1),
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1),
    GOOGLE_REDIRECT_URI: z.string().min(1),
});

export const env = envSchema.parse(process.env);

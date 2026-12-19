import { zValidator } from "@hono/zod-validator";
import type { z } from "zod";

// checks a JSON body against the schema and answers 400 before the route runs
export function validateJson<T extends z.ZodType>(schema: T) {
    return zValidator("json", schema, (result, c) => {
        if (!result.success) {
            return c.json({ message: "Invalid request" }, 400);
        }
    });
}

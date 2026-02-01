import { z } from "zod";

export const createCommentSchema = z.object({
    propertyId: z.string().trim().min(1, "Required"),
    content: z.string().trim().min(1, "Required"),
});


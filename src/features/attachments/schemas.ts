import { z } from "zod";

export const createAttachmentSchema = z.object({
    propertyId: z.string().trim().min(1, "Required"),
    file: z.instanceof(File),
});


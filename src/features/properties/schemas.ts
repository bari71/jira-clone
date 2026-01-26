import { z } from "zod";

import { PropertyStatus } from "./types";

export const createPropertySchema = z.object({
    name: z.string().trim().min(1, "Required"),
    status: z.nativeEnum(PropertyStatus, { error: "Required" }),
    clientId: z.string().trim().min(1, "Required"),
    dueDate: z.coerce.date(),
    assigneeId: z.string().trim().min(1, "Required"),
    description: z.string().optional(),
})
import { z } from "zod";

export const createClientSchema = z.object({
    name: z.string().min(1, 'Required'),
    image: z.union([
        z.instanceof(File),
        z.string().transform((val) => val === '' ? undefined : val)
    ])
    .optional(),
});

export const updateClientSchema = z.object({
    name: z.string().min(1, 'Must be 1 or more characters').optional(),
    image: z.union([
        z.instanceof(File),
        z.string().transform((val) => val === '' ? undefined : val)
    ])
    .optional(),
});
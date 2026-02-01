import { Models } from "node-appwrite";

export type Comment = Models.Document & {
    clientId: string;
    propertyId: string;
    authorId: string;
    content: string;
    author?: {
        name?: string;
        email?: string;
    };
}


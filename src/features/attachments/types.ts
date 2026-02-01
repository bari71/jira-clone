import { Models } from "node-appwrite";

export type Attachment = Models.Document & {
    clientId: string;
    propertyId: string;
    uploaderId: string;
    fileId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    url: string;
    uploader?: {
        name?: string;
        email?: string;
    };
}


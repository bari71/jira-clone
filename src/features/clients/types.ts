import { Models } from 'node-appwrite';

export type Client = Models.Document & {
    name: string;
    imageUrl: string;
    inviteCode: string;
    userId: string;
}
import { Models } from "node-appwrite";

export enum PropertyStatus {
    BACKLOG = "BACKLOG",
    TODO = "TODO",
    IN_PROGRESS = "IN_PROGRESS",
    IN_REVIEW = "IN_REVIEW",
    DONE = "DONE"
}

export type Property = Models.Document & {
    name: string;
    status: PropertyStatus;
    clientId: string;
    assigneeId: string;
    position: number;
    dueDate: string;
    description?: string;
    assignee?: Models.Document & {
        name?: string;
        email?: string;
    };
} 
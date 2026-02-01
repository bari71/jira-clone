import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import z from "zod";
import { ID, Permission, Role, Query } from "node-appwrite";

import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, PROPERTIES_ID, ATTACHMENTS_ID, ATTACHMENTS_BUCKET_ID } from "@/lib/config";
import { getMember } from "@/features/members/utils";
import { createAdminClient, createSessionClient } from "@/lib/appwrite";
import { MemberRole } from "@/features/members/types";
import { Attachment } from "../types";
import { createAttachmentSchema } from "../schemas";
import { Property } from "@/features/properties/types";

const app = new Hono()
    .get(
        '/',
        sessionMiddleware,
        zValidator('query', z.object({ propertyId: z.string() })),
        async (c) => {
            const { users } = await createAdminClient();
            const databases = c.get('databases');
            const user = c.get('user');
            const { propertyId } = c.req.valid('query');

            const property = await databases.getDocument<Property>(
                DATABASE_ID,
                PROPERTIES_ID,
                propertyId
            );

            const member = await getMember({
                databases,
                clientId: property.clientId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const attachments = await databases.listDocuments<Attachment>(
                DATABASE_ID,
                ATTACHMENTS_ID,
                [
                    Query.equal('propertyId', propertyId),
                    Query.orderDesc('$createdAt')
                ]
            );

            const populated = await Promise.all(
                attachments.documents.map(async (attachment) => {
                    const uploader = await users.get(attachment.uploaderId);
                    return {
                        ...attachment,
                        uploader: {
                            name: uploader.name,
                            email: uploader.email,
                        }
                    };
                })
            );

            return c.json({
                data: {
                    ...attachments,
                    documents: populated,
                }
            });
        }
    )
    .post(
        '/',
        sessionMiddleware,
        zValidator('form', createAttachmentSchema),
        async (c) => {
            const databases = c.get('databases');
            const storage = c.get('storage');
            const user = c.get('user');
            const { propertyId, file } = c.req.valid('form');

            const property = await databases.getDocument<Property>(
                DATABASE_ID,
                PROPERTIES_ID,
                propertyId
            );

            const member = await getMember({
                databases,
                clientId: property.clientId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const createdFile = await storage.createFile(
                ATTACHMENTS_BUCKET_ID,
                ID.unique(),
                file,
                [
                    Permission.read(Role.users()),
                    Permission.update(Role.user(user.$id)),
                    Permission.delete(Role.user(user.$id)),
                ]
            );

            const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!;
            const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT!;
            const url = `${endpoint}/storage/buckets/${ATTACHMENTS_BUCKET_ID}/files/${createdFile.$id}/view?project=${projectId}`;

            const attachment = await databases.createDocument<Attachment>(
                DATABASE_ID,
                ATTACHMENTS_ID,
                ID.unique(),
                {
                    clientId: property.clientId,
                    propertyId,
                    uploaderId: user.$id,
                    fileId: createdFile.$id,
                    fileName: createdFile.name,
                    fileType: createdFile.mimeType ?? 'application/octet-stream',
                    fileSize: createdFile.sizeOriginal,
                    url,
                }
            );

            return c.json({ data: attachment });
        }
    )
    .delete(
        '/:attachmentId',
        sessionMiddleware,
        async (c) => {
            const { attachmentId } = c.req.param();
            const databases = c.get('databases');
            const user = c.get('user');

            const attachment = await databases.getDocument<Attachment>(
                DATABASE_ID,
                ATTACHMENTS_ID,
                attachmentId
            );

            const member = await getMember({
                databases,
                clientId: attachment.clientId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const canDelete =
                member.role === MemberRole.ADMIN || attachment.uploaderId === user.$id;

            if (!canDelete) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const sessionClient = await createSessionClient();
            await sessionClient.storage.deleteFile(ATTACHMENTS_BUCKET_ID, attachment.fileId);
            await sessionClient.databases.deleteDocument(
                DATABASE_ID,
                ATTACHMENTS_ID,
                attachmentId
            );

            return c.json({ data: { $id: attachmentId } });
        }
    );

export default app;


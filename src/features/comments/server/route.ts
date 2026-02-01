import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import z from "zod";
import { ID, Query } from "node-appwrite";

import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, COMMENTS_ID, PROPERTIES_ID } from "@/lib/config";
import { getMember } from "@/features/members/utils";
import { createAdminClient } from "@/lib/appwrite";
import { Property } from "@/features/properties/types";
import { Comment } from "../types";
import { createCommentSchema } from "../schemas";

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

            const comments = await databases.listDocuments<Comment>(
                DATABASE_ID,
                COMMENTS_ID,
                [
                    Query.equal('propertyId', propertyId),
                    Query.orderAsc('$createdAt')
                ]
            );

            const populatedComments = await Promise.all(
                comments.documents.map(async (comment) => {
                    const author = await users.get(comment.authorId);
                    return {
                        ...comment,
                        author: {
                            name: author.name,
                            email: author.email,
                        }
                    };
                })
            );

            return c.json({
                data: {
                    ...comments,
                    documents: populatedComments,
                }
            });
        }
    )
    .post(
        '/',
        sessionMiddleware,
        zValidator('json', createCommentSchema),
        async (c) => {
            const databases = c.get('databases');
            const user = c.get('user');
            const { propertyId, content } = c.req.valid('json');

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

            const comment = await databases.createDocument<Comment>(
                DATABASE_ID,
                COMMENTS_ID,
                ID.unique(),
                {
                    clientId: property.clientId,
                    propertyId,
                    authorId: user.$id,
                    content,
                }
            );

            return c.json({ data: comment });
        }
    );

export default app;


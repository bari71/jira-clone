import { sessionMiddleware } from "@/lib/session-middleware";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { createPropertySchema } from "../schemas";
import { DATABASE_ID, MEMBERS_ID, PROPERTIES_ID } from "@/lib/config";
import { ID, Query } from "node-appwrite";
import { getMember } from "@/features/members/utils";
import z from "zod";
import { Property, PropertyStatus } from "../types";
import { createAdminClient } from "@/lib/appwrite";

const app = new Hono()
    .get(
        '/',
        sessionMiddleware,
        zValidator(
            "query",
            z.object({
                clientId: z.string(),
                assigneeId: z.string().nullish(),
                status: z.enum(PropertyStatus).nullish(),
                search: z.string().nullish(),
                dueDate: z.string().nullish(),
            }),
        ),
        async (c) => {
            const { users } = await createAdminClient();
            const databases = c.get('databases');
            const user = c.get('user');

            const {
                clientId,
                status,
                search,
                assigneeId,
                dueDate,
            } = c.req.valid('query');

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const query = [
                Query.equal("clientId", clientId),
                Query.orderDesc("$createdAt")
            ]

            if (status) {
                console.log("status: ", status);
                query.push(Query.equal("status", status));
            }

            if (assigneeId) {
                console.log("assigneeId: ", assigneeId);
                query.push(Query.equal("assigneeId", assigneeId));
            }

            if (dueDate) {
                console.log("dueDate: ", dueDate);
                query.push(Query.equal("dueDate", dueDate));
            }

            if (search) {
                console.log("search: ", search);
                query.push(Query.equal("search", search));
            }

            const properties = await databases.listDocuments<Property>(
                DATABASE_ID,
                PROPERTIES_ID,
                query
            );

            const assigneeIds = properties.documents.map((property) => property.assigneeId);

            const members = await databases.listDocuments(
                DATABASE_ID,
                MEMBERS_ID,
                assigneeIds.length > 0 ? [Query.contains('$id', assigneeIds)] : []
            )

            const assignees = await Promise.all(
                members.documents.map(async (member) => {
                    const user = await users.get(member.userId);

                    return {
                        ...member,
                        name: user.name,
                        email: user.email,
                    }
                })
            )

            const populatedProperties = properties.documents.map((property) => {
                const assignee = assignees.find((assignee) => assignee.$id === property.assigneeId);
                return {
                    ...property,
                    assignee,
                }
            })

            return c.json({
                data: {
                    ...properties,
                    documents: populatedProperties,
                }
            })
        }
    )
    .post(
        '/',
        sessionMiddleware,
        zValidator('json', createPropertySchema),
        async (c) => {
            const user = c.get('user');
            const databases = c.get('databases');
            const { name, status, dueDate, assigneeId, clientId } = c.req.valid('json');

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const highestPositionProperty = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal("status", status),
                    Query.equal("clientId", clientId),
                    Query.orderAsc("position"),
                    Query.limit(1)
                ]
            );

            const newPosition =
                highestPositionProperty.documents.length > 0
                ? highestPositionProperty.documents[0].position + 1000
                : 1000;

            const property = await databases.createDocument(
                DATABASE_ID,
                PROPERTIES_ID,
                ID.unique(),
                {
                    name,
                    status,
                    clientId,
                    dueDate,
                    assigneeId,
                    position: newPosition,
                }
            );

            return c.json({ data: property });
        }
    )
    .delete(
        "/:propertyId",
        sessionMiddleware,
        async (c) => {
            const user = c.get('user');
            const databases = c.get('databases');
            const { propertyId } = c.req.param();

            const property = await databases.getDocument(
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

            await databases.deleteDocument(
                DATABASE_ID,
                PROPERTIES_ID,
                propertyId
            );

            return c.json({ data: { $id: propertyId } });
        }
    )
    .patch(
        '/:propertyId',
        sessionMiddleware,
        zValidator('json', createPropertySchema.partial()),
        async (c) => {
            const user = c.get('user');
            const databases = c.get('databases');
            const { name, status, dueDate, assigneeId, description } = c.req.valid('json');
            const { propertyId } = c.req.param();

            const existingProperty = await databases.getDocument(
                DATABASE_ID,
                PROPERTIES_ID,
                propertyId
            );

            const member = await getMember({
                databases,
                clientId: existingProperty.clientId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const property = await databases.updateDocument(
                DATABASE_ID,
                PROPERTIES_ID,
                propertyId,
                {
                    name,
                    status,
                    dueDate,
                    assigneeId,
                    description
                }
            );

            return c.json({ data: property });
        }
    )
    .get(
        "/:propertyId",
        sessionMiddleware,
        async (c) => {
            const currentUser = c.get('user');
            const databases = c.get('databases');
            const { users } = await createAdminClient();
            const { propertyId } = c.req.param();

            const property = await databases.getDocument(
                DATABASE_ID,
                PROPERTIES_ID,
                propertyId
            );

            const currentMember = await getMember({
                databases,
                clientId: property.clientId,
                userId: currentUser.$id
            });

            if (!currentMember) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const member = await databases.getDocument(
                DATABASE_ID,
                MEMBERS_ID,
                property.assigneeId
            );

            const user = await users.get(member.userId);

            const assignee = {
                ...member,
                name: user.name,
                email: user.email,
            }


            return c.json({
                data: {
                    ...property,
                    assignee,
                }
            })

        }
    )
    .post(
        '/bulk-update',
        sessionMiddleware,
        zValidator(
            'json',
            z.object({
                properties: z.array(
                    z.object({
                        $id: z.string(),
                        status: z.nativeEnum(PropertyStatus),
                        position: z.number().int().positive().min(1000).max(1_000_000)
                    })
                ),
            })
        ),
        async (c) => {
                const databases = c.get('databases');
                const { properties } = await c.req.valid('json');
                const user = c.get('user');

                const propertiesToUpdate = await databases.listDocuments<Property>(
                    DATABASE_ID,
                    PROPERTIES_ID,
                    [Query.contains('$id', properties.map((property) => property.$id))]
                );

                const clientIds = new Set(propertiesToUpdate.documents.map(property => property.clientId));

                if (clientIds.size !== 1) {
                    return c.json({ error: 'Properties must be in the same client' }, 400);
                }

                const clientId = clientIds.values().next().value as string;

                const member = await getMember({
                    databases,
                    clientId,
                    userId: user.$id
                });

                if (!member) {
                    return c.json({ error: 'Unauthorized' }, 401);
                }

                const updatedProperties = await Promise.all(
                    properties.map(async (property) => {
                        const { $id, status, position } = property;
                        return databases.updateDocument<Property>(
                            DATABASE_ID,
                            PROPERTIES_ID,
                            $id,
                            {
                                status,
                                position
                            }
                        ) 
                    })
                )

                return c.json({ data: updatedProperties });

        }
    )
export default app;

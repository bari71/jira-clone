import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { createClientSchema, updateClientSchema } from "../schemas";
import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, IMAGES_BUCKET_ID, MEMBERS_ID, PROPERTIES_ID, CLIENTS_ID } from "@/lib/config";
import { ID, Query } from "node-appwrite";
import { MemberRole } from "@/features/members/types";
import { generateInviteCode } from "@/lib/utils";
import { getMember } from "@/features/members/utils";
import z from "zod";
import { Client } from "../types";
import { endOfMonth, startOfMonth, subMonths } from "date-fns";
import { PropertyStatus } from "@/features/properties/types";

const app = new Hono()
    .get(
        '/',
        sessionMiddleware,
        async (c) => {
            const user = c.get('user');
            const databases = c.get('databases');
            const members = await databases.listDocuments(
                DATABASE_ID,
                MEMBERS_ID,
                [Query.equal('userId', user.$id)]
            )

            if (members.total === 0) {
                return c.json({ 
                    data: { 
                        documents: [], 
                        total: 0
                    } 
                })
            }

            const clientIds = members.documents.map((member) => member.clientId);

            const clients = await databases.listDocuments(
                DATABASE_ID,
                CLIENTS_ID,
                [
                    Query.orderDesc('$createdAt'), 
                    Query.contains('$id', clientIds)
                ]
            )
            return c.json({ data: clients })
        }
    )
    .post(
        '/',
        zValidator('form', createClientSchema),
        sessionMiddleware,
        async (c) => {
            const databases = c.get('databases');
            const user = c.get('user');
            const storage = c.get('storage');

            const { name, image } = c.req.valid('form');

            let uploadedImageUrl: string | undefined;

            if (image instanceof File) {
                const file = await storage.createFile(
                    IMAGES_BUCKET_ID,
                    ID.unique(),
                    image,
                );

                const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!;
                const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT!;
                uploadedImageUrl = `${endpoint}/storage/buckets/${IMAGES_BUCKET_ID}/files/${file.$id}/view?project=${projectId}`;
            }

            // add client
            const client = await databases.createDocument(
                DATABASE_ID,
                CLIENTS_ID,
                ID.unique(), 
                {
                    name,
                    userId: user.$id,
                    imageUrl: uploadedImageUrl,
                    inviteCode: generateInviteCode(6)
                },
            );

            // add member
            await databases.createDocument(
                DATABASE_ID,
                MEMBERS_ID,
                ID.unique(),
                {
                    clientId: client.$id,
                    userId: user.$id,
                    role: MemberRole.ADMIN
                }
            )

            return c.json({ data: client })
        }
    )
    .patch(
        '/:clientId',
        zValidator('form', updateClientSchema),
        sessionMiddleware,
        async (c) => {
            const databases = c.get('databases');
            const storage = c.get('storage');
            const user = c.get('user');

            const { clientId } = c.req.param();
            const { name, image } = c.req.valid('form');

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            })

            if (!member || member.role !== MemberRole.ADMIN) {
                return c.json({ error: 'Unauthorized' }, 401)
            }

            let uploadedImageUrl: string | undefined;

            if (image instanceof File) {
                const file = await storage.createFile(
                    IMAGES_BUCKET_ID,
                    ID.unique(),
                    image,
                );

                const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!;
                const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT!;
                uploadedImageUrl = `${endpoint}/storage/buckets/${IMAGES_BUCKET_ID}/files/${file.$id}/view?project=${projectId}`;
            } else {
                uploadedImageUrl = image;
            }

            const client = await databases.updateDocument(
                DATABASE_ID,
                CLIENTS_ID,
                clientId,
                {
                    name,
                    imageUrl: uploadedImageUrl
                }
            )
        
            return c.json({ data: client });
        }
    )
    .delete(
        '/:clientId',
        sessionMiddleware,
        async (c) => {
            const databases = c.get('databases');
            const user = c.get('user');

            const { clientId } = c.req.param();

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            })

            if (!member || member.role !== MemberRole.ADMIN) {
                return c.json({ error: 'Unauthorized' }, 401)
            }

            await databases.deleteDocument(
                DATABASE_ID,
                CLIENTS_ID,
                clientId
            );

            return c.json({ data: { $id: clientId } });
        }
    )
    .post(
        '/:clientId/reset-invite-code',
        sessionMiddleware,
        async (c) => {
            const databases = c.get('databases');
            const user = c.get('user');

            const { clientId } = c.req.param();

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            })

            if (!member || member.role !== MemberRole.ADMIN) {
                return c.json({ error: 'Unauthorized' }, 401)
            }

            const client =await databases.updateDocument(
                DATABASE_ID,
                CLIENTS_ID,
                clientId,
                {
                    inviteCode: generateInviteCode(6)
                }
            );

            return c.json({ data: client });
        }
    )
    .post(
        '/:clientId/join',
        sessionMiddleware,
        zValidator('json', z.object({ code: z.string()})),
        async (c) => {
            const { clientId } = c.req.param();
            const { code } = c.req.valid('json');

            const databases = c.get('databases');
            const user = c.get('user');

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            });
            
            if (member) {
                return c.json({ error: 'Already a member of this client' }, 400);
            }

            const client = await databases.getDocument<Client>(
                DATABASE_ID,
                CLIENTS_ID,
                clientId
            );

            if (client.inviteCode !== code) {
                return c.json({ error: 'Invalid invite code' }, 400);
            }

            await databases.createDocument(
                DATABASE_ID,
                MEMBERS_ID,
                ID.unique(),
                {
                  clientId,
                  userId: user.$id,
                  role: MemberRole.MEMBER  
                }
            )

            return c.json({ data: client });
        }
    )
    .get(
        '/:clientId',
        sessionMiddleware,
        async (c) => {
            const { clientId } = c.req.param();
            const databases = c.get('databases');
            const user = c.get('user');

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            })

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401)
            }

            const client = await databases.getDocument<Client>(
                DATABASE_ID,
                CLIENTS_ID,
                clientId
            );

            return c.json({ data: client });
        }

    )
    .get(
        '/:clientId/info',
        sessionMiddleware,
        async (c) => {
            const { clientId } = c.req.param();
            const databases = c.get('databases');

            const client = await databases.getDocument<Client>(
                DATABASE_ID,
                CLIENTS_ID,
                clientId
            );

            return c.json({ data: { $id: client.$id, name: client.name, imageUrl: client.imageUrl } });
        }

    )

    .get(
        '/:clientId/analytics',
        sessionMiddleware,
        async (c) => {
            const databases = c.get('databases');
            const user = c.get('user');

            const { clientId } = c.req.param();

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id
            })

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401)
            }

            const now = new Date();
            const thisMonthStart = startOfMonth(now);
            const thisMonthEnd = endOfMonth(now);
            const lastMonthStart = startOfMonth(subMonths(now, 1));
            const lastMonthEnd = endOfMonth(subMonths(now, 1));

            const thisMonthProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.greaterThanEqual('$createdAt', thisMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', thisMonthEnd.toISOString()),
                ]
            )

            const lastMonthProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.greaterThanEqual('$createdAt', lastMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', lastMonthEnd.toISOString()),
                ]
            )

            const propertyCount = thisMonthProperties.total;
            const propertyDifference = propertyCount - lastMonthProperties.total;
            

            const thisMonthAssignedProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.equal('assigneeId', user.$id),
                    Query.greaterThanEqual('$createdAt', thisMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', thisMonthEnd.toISOString()),
                ]
            )

            const lastMonthAssignedProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.equal('assigneeId', user.$id),
                    Query.greaterThanEqual('$createdAt', lastMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', lastMonthEnd.toISOString()),
                ]
            )

            const assignedPropertyCount = thisMonthAssignedProperties.total;
            const assignedPropertyDifference = assignedPropertyCount - lastMonthAssignedProperties.total;


            const thisMonthIncompleteProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.notEqual('status', PropertyStatus.DONE),
                    Query.greaterThanEqual('$createdAt', thisMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', thisMonthEnd.toISOString()),
                ]
            )

            const lastMonthIncompleteProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.notEqual('status', PropertyStatus.DONE),
                    Query.greaterThanEqual('$createdAt', lastMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', lastMonthEnd.toISOString()),
                ]
            )

            const incompletePropertyCount = thisMonthIncompleteProperties.total;
            const incompletePropertyDifference = incompletePropertyCount - lastMonthIncompleteProperties.total;


            const thisMonthCompletedProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.equal('status', PropertyStatus.DONE),
                    Query.greaterThanEqual('$createdAt', thisMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', thisMonthEnd.toISOString()),
                ]
            )

            const lastMonthCompletedProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.equal('status', PropertyStatus.DONE),
                    Query.greaterThanEqual('$createdAt', lastMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', lastMonthEnd.toISOString()),
                ]
            )

            const completedPropertyCount = thisMonthCompletedProperties.total;
            const completedPropertyDifference = completedPropertyCount - lastMonthCompletedProperties.total;


            const thisMonthOverdueProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.notEqual('status', PropertyStatus.DONE),
                    Query.lessThan('dueDate', now.toISOString()),
                    Query.greaterThanEqual('$createdAt', thisMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', thisMonthEnd.toISOString()),
                ]
            )

            const lastMonthOverdueProperties = await databases.listDocuments(
                DATABASE_ID,
                PROPERTIES_ID,
                [
                    Query.equal('clientId', clientId),
                    Query.notEqual('status', PropertyStatus.DONE),
                    Query.lessThan('dueDate', now.toISOString()),
                    Query.greaterThanEqual('$createdAt', lastMonthStart.toISOString()),
                    Query.lessThanEqual('$createdAt', lastMonthEnd.toISOString()),
                ]
            )

            const overduePropertyCount = thisMonthOverdueProperties.total;
            const overduePropertyDifference = completedPropertyCount - lastMonthOverdueProperties.total;
        
            return c.json({
                data: {
                    propertyCount,
                    propertyDifference,
                    assignedPropertyCount,
                    assignedPropertyDifference,
                    incompletePropertyCount,
                    incompletePropertyDifference,
                    completedPropertyCount,
                    completedPropertyDifference,
                    overduePropertyCount,
                    overduePropertyDifference,
                }
            })
        }
    )
export default app;
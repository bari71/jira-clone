import { createAdminClient } from "@/lib/appwrite";
import { Hono } from "hono";
import z from "zod";
import { sessionMiddleware } from "@/lib/session-middleware";
import { zValidator } from "@hono/zod-validator";
import { getMember } from "../utils";
import { DATABASE_ID, MEMBERS_ID } from "@/lib/config";
import { Query } from "node-appwrite";
import { Member, MemberRole } from "../types";

const app = new Hono()
    .get(
        '/',
        sessionMiddleware,
        zValidator('query', z.object({ clientId: z.string() })),
        async (c) => {
            const { users } = await createAdminClient();
            const databases = c.get('databases')
            const user = c.get('user')
            const { clientId } = c.req.valid('query')

            const member = await getMember({
                databases,
                clientId,
                userId: user.$id,
            })

            if (!member) {
                return c.json({ error: 'You are not a member of this client' }, 401)
            }

            const members = await databases.listDocuments<Member>(
                DATABASE_ID,
                MEMBERS_ID,
                [
                    Query.equal('clientId', clientId)
                ]
            )

            const populatedMembers = await Promise.all(
                members.documents.map(async (member) => {
                    const user = await users.get(member.userId)
                    return {
                        ...member,
                        name: user.name,
                        email: user.email,
                    }
                })
            )

            return c.json({ 
                data: {
                    ...members,
                    documents: populatedMembers,
                } 
            })
        }
    )
    .delete(
        '/:memberId',
        sessionMiddleware,
        async (c) => {
            const { memberId } = c.req.param()
            const databases = c.get('databases')
            const user = c.get('user')

            const memberToDelete = await databases.getDocument(
                DATABASE_ID,
                MEMBERS_ID,
                memberId,
            );

            const allMembersInClient = await databases.listDocuments(
                DATABASE_ID,
                MEMBERS_ID,
                [
                    Query.equal('clientId', memberToDelete.clientId)
                ],
            );

            if (allMembersInClient.documents.length === 1) {
                return c.json({ error: 'You cannot delete the last member of the client' }, 400)
            }
            
            const member = await getMember({
                databases,
                clientId: memberToDelete.clientId,
                userId: user.$id,
            })

            if (!member) {
                return c.json({ error: 'You are not a member of this client' }, 401)
            }

            if (member.$id !== memberToDelete.$id && member.role !== MemberRole.ADMIN) {
                return c.json({ error: 'You are not authorized to delete this member' }, 401)
            }

            await databases.deleteDocument(
                DATABASE_ID,
                MEMBERS_ID,
                memberToDelete.$id,
            );

            return c.json({ data: { $id: memberToDelete.$id } })
        }
    )
    .patch(
        '/:memberId',
        sessionMiddleware,
        zValidator('json', z.object({
            role: z.nativeEnum(MemberRole),
        })),
        async (c) => {
            const { memberId } = c.req.param()
            const { role } = c.req.valid('json')
            const databases = c.get('databases')
            const user = c.get('user')

            const memberToUpdate = await databases.getDocument(
                DATABASE_ID,
                MEMBERS_ID,
                memberId,
            );

            const allMembersInClient = await databases.listDocuments(
                DATABASE_ID,
                MEMBERS_ID,
                [
                    Query.equal('clientId', memberToUpdate.clientId)
                ],
            );

            if (allMembersInClient.documents.length === 1) {
                return c.json({ error: 'You cannot delete the last member of the client' }, 400)
            }
            
            const member = await getMember({
                databases,
                clientId: memberToUpdate.clientId,
                userId: user.$id,
            })

            if (!member) {
                return c.json({ error: 'You are not a member of this client' }, 401)
            }

            if (member.role !== MemberRole.ADMIN) {
                return c.json({ error: 'You are not authorized to delete this member' }, 401)
            }

            if (allMembersInClient.documents.length === 1) {
                return c.json({ error: 'You cannot downgrade the only member of the client' }, 400)
            }

            await databases.updateDocument(
                DATABASE_ID,
                MEMBERS_ID,
                memberId,
                {
                    role,
                }
            );

            return c.json({ data: { $id: memberToUpdate.$id } })
        }
    )
export default app;
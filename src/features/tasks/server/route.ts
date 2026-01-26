import { sessionMiddleware } from "@/lib/session-middleware";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { createTaskSchema } from "../schemas";
import { DATABASE_ID, MEMBERS_ID, TASKS_ID } from "@/lib/config";
import { ID, Query } from "node-appwrite";
import { getMember } from "@/features/members/utils";
import z from "zod";
import { Task, TaskStatus } from "../types";
import { createAdminClient } from "@/lib/appwrite";

const app = new Hono()
    .get(
        '/',
        sessionMiddleware,
        zValidator(
            "query",
            z.object({
                workspaceId: z.string(),
                assigneeId: z.string().nullish(),
                status: z.enum(TaskStatus).nullish(),
                search: z.string().nullish(),
                dueDate: z.string().nullish(),
            }),
        ),
        async (c) => {
            const { users } = await createAdminClient();
            const databases = c.get('databases');
            const user = c.get('user');

            const {
                workspaceId,
                status,
                search,
                assigneeId,
                dueDate,
            } = c.req.valid('query');

            const member = await getMember({
                databases,
                workspaceId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const query = [
                Query.equal("workspaceId", workspaceId),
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

            const tasks = await databases.listDocuments<Task>(
                DATABASE_ID,
                TASKS_ID,
                query
            );

            const assigneeIds = tasks.documents.map((task) => task.assigneeId);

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

            const populatedTasks = tasks.documents.map((task) => {
                const assignee = assignees.find((assignee) => assignee.$id === task.assigneeId);
                return {
                    ...task,
                    assignee,
                }
            })

            return c.json({
                data: {
                    ...tasks,
                    documents: populatedTasks,
                }
            })
        }
    )
    .post(
        '/',
        sessionMiddleware,
        zValidator('json', createTaskSchema),
        async (c) => {
            const user = c.get('user');
            const databases = c.get('databases');
            const { name, status, dueDate, assigneeId, workspaceId } = c.req.valid('json');

            const member = await getMember({
                databases,
                workspaceId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const highestPositionTask = await databases.listDocuments(
                DATABASE_ID,
                TASKS_ID,
                [
                    Query.equal("status", status),
                    Query.equal("workspaceId", workspaceId),
                    Query.orderAsc("position"),
                    Query.limit(1)
                ]
            );

            const newPosition =
                highestPositionTask.documents.length > 0
                ? highestPositionTask.documents[0].position + 1000
                : 1000;

            const task = await databases.createDocument(
                DATABASE_ID,
                TASKS_ID,
                ID.unique(),
                {
                    name,
                    status,
                    workspaceId,
                    dueDate,
                    assigneeId,
                    position: newPosition,
                }
            );

            return c.json({ data: task });
        }
    )
    .delete(
        "/:taskId",
        sessionMiddleware,
        async (c) => {
            const user = c.get('user');
            const databases = c.get('databases');
            const { taskId } = c.req.param();

            const task = await databases.getDocument(
                DATABASE_ID,
                TASKS_ID,
                taskId
            );

            const member = await getMember({
                databases,
                workspaceId: task.workspaceId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            await databases.deleteDocument(
                DATABASE_ID,
                TASKS_ID,
                taskId
            );

            return c.json({ data: { $id: taskId } });
        }
    )
    .patch(
        '/:taskId',
        sessionMiddleware,
        zValidator('json', createTaskSchema.partial()),
        async (c) => {
            const user = c.get('user');
            const databases = c.get('databases');
            const { name, status, dueDate, assigneeId, description } = c.req.valid('json');
            const { taskId } = c.req.param();

            const existingTask = await databases.getDocument(
                DATABASE_ID,
                TASKS_ID,
                taskId
            );

            const member = await getMember({
                databases,
                workspaceId: existingTask.workspaceId,
                userId: user.$id
            });

            if (!member) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const task = await databases.updateDocument(
                DATABASE_ID,
                TASKS_ID,
                taskId,
                {
                    name,
                    status,
                    dueDate,
                    assigneeId,
                    description
                }
            );

            return c.json({ data: task });
        }
    )
    .get(
        "/:taskId",
        sessionMiddleware,
        async (c) => {
            const currentUser = c.get('user');
            const databases = c.get('databases');
            const { users } = await createAdminClient();
            const { taskId } = c.req.param();

            const task = await databases.getDocument(
                DATABASE_ID,
                TASKS_ID,
                taskId
            );

            const currentMember = await getMember({
                databases,
                workspaceId: task.workspaceId,
                userId: currentUser.$id
            });

            if (!currentMember) {
                return c.json({ error: 'Unauthorized' }, 401);
            }

            const member = await databases.getDocument(
                DATABASE_ID,
                MEMBERS_ID,
                task.assigneeId
            );

            const user = await users.get(member.userId);

            const assignee = {
                ...member,
                name: user.name,
                email: user.email,
            }


            return c.json({
                data: {
                    ...task,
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
                tasks: z.array(
                    z.object({
                        $id: z.string(),
                        status: z.nativeEnum(TaskStatus),
                        position: z.number().int().positive().min(1000).max(1_000_000)
                    })
                ),
            })
        ),
        async (c) => {
                const databases = c.get('databases');
                const { tasks } = await c.req.valid('json');
                const user = c.get('user');

                const tasksToUpdate = await databases.listDocuments<Task>(
                    DATABASE_ID,
                    TASKS_ID,
                    [Query.contains('$id', tasks.map((task) => task.$id))]
                );

                const workspaceIds = new Set(tasksToUpdate.documents.map(task => task.workspaceId));

                if (workspaceIds.size !== 1) {
                    return c.json({ error: 'Tasks must be in the same workspace' }, 400);
                }

                const workspaceId = workspaceIds.values().next().value as string;

                const member = await getMember({
                    databases,
                    workspaceId,
                    userId: user.$id
                });

                if (!member) {
                    return c.json({ error: 'Unauthorized' }, 401);
                }

                const updatedTasks = await Promise.all(
                    tasks.map(async (task) => {
                        const { $id, status, position } = task;
                        return databases.updateDocument<Task>(
                            DATABASE_ID,
                            TASKS_ID,
                            $id,
                            {
                                status,
                                position
                            }
                        ) 
                    })
                )

                return c.json({ data: updatedTasks });

        }
    )
export default app;

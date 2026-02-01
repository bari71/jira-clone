import { Hono } from 'hono';
import { handle } from 'hono/vercel';
import auth from '@/features/auth/server/route';
import clients from '@/features/clients/server/route';
import members from '@/features/members/server/route';
import properties from '@/features/properties/server/route';
import attachments from '@/features/attachments/server/route';

const app = new Hono().basePath('/api');

const routes = app
    .route('/auth', auth)
    .route('/clients', clients)
    .route('/members', members)
    .route('/properties', properties)
    .route('/attachments', attachments)
    
export const POST = handle(app)
export const GET = handle(app)
export const PATCH = handle(app)
export const DELETE = handle(app)

export type AppType = typeof routes;
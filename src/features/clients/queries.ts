'use server';

import { DATABASE_ID, MEMBERS_ID, CLIENTS_ID } from '@/lib/config';
import { Query } from 'node-appwrite';
import { getMember } from '../members/utils';
import { Client } from './types';
import { createSessionClient } from '@/lib/appwrite';

export const getClients = async () => {
    const { account, databases } = await createSessionClient();
    const user = await account.get();

    const members = await databases.listDocuments(
        DATABASE_ID,
        MEMBERS_ID,
        [Query.equal('userId', user.$id)]
    )

    if (members.total === 0) {
        return { documents: [], total: 0 };
    }

    const clientIds = members.documents.map((member) => member.clientId);


    const clients = await databases.listDocuments(
        DATABASE_ID,
        CLIENTS_ID,
        [
            Query.orderDesc('$createdAt'),
            Query.contains('$id', clientIds)
        ],
    )

    return clients;
}

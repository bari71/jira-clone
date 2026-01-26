import { Query, type Databases } from "node-appwrite";
import { DATABASE_ID, MEMBERS_ID } from "@/lib/config";

interface GetMemberProps {
    databases: Databases;
    userId: string;
    clientId: string;
}

export const getMember = async ({
    databases,
    clientId,
    userId,
}: GetMemberProps) => {
    const members = await databases.listDocuments(
        DATABASE_ID,
        MEMBERS_ID,
        [
            Query.equal('clientId', clientId), 
            Query.equal('userId', userId)
        ]
    )

    return members.documents[0];
}
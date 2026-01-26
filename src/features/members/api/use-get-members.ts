import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

interface useGetMembersProps {
    clientId: string;
}


export const useGetMembers = ({
    clientId,
} : useGetMembersProps) => {
    const query = useQuery({
        queryKey: ['members', clientId],
        queryFn: async () => {
            const response = await client.api.members.$get( { query: { clientId } } ) // uses axios under the hood

            if (!response.ok) {
                throw new Error('Failed to get members');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}
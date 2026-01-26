import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

interface UseGetClientProps {
    clientId: string;
}

export const useGetClient = ({ clientId }: UseGetClientProps) => {
    const query = useQuery({
        queryKey: ['client', clientId],
        queryFn: async () => {
            const response = await client.api.clients[':clientId'].$get({
                param: {
                    clientId
                }
            }) // uses axios under the hood

            if (!response.ok) {
                throw new Error('Failed to get client');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}
import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

interface useGetClientInfo {
    clientId: string;
}

export const useGetClientInfo = ({ clientId }: useGetClientInfo) => {
    const query = useQuery({
        queryKey: ['client-info', clientId],
        queryFn: async () => {
            const response = await client.api.clients[':clientId']['info'].$get({
                param: {
                    clientId
                }
            }) // uses axios under the hood

            if (!response.ok) {
                throw new Error('Failed to get client info');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}
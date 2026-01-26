import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { InferResponseType } from "hono";

interface UseGetClientAnalytics {
    clientId: string;
}

export type ClientAnalyticsResponseType = InferResponseType<typeof client.api.clients[':clientId']['analytics']['$get'], 200>;

export const useGetClientAnalytics = ({ clientId }: UseGetClientAnalytics) => {
    const query = useQuery({
        queryKey: ['client-analytics', clientId],
        queryFn: async () => {
            const response = await client.api.clients[':clientId']['analytics'].$get({
                param: {
                    clientId
                }
            })

            if (!response.ok) {
                throw new Error('Failed to get client analytics');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}
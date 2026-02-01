import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { InferResponseType } from "hono";

interface UseGetClientMeProps {
    clientId: string;
}

export type ClientMeResponseType = InferResponseType<typeof client.api.clients[':clientId']['me']['$get'], 200>;

export const useGetClientMe = ({ clientId }: UseGetClientMeProps) => {
    const query = useQuery({
        queryKey: ['client-me', clientId],
        queryFn: async () => {
            const response = await client.api.clients[':clientId']['me'].$get({
                param: {
                    clientId
                }
            })

            if (!response.ok) {
                throw new Error('Failed to get client membership');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}


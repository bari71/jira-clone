import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

export const useGetClients = () => {
    const query = useQuery({
        queryKey: ['clients'],
        queryFn: async () => {
            const response = await client.api.clients.$get() // uses axios under the hood

            if (!response.ok) {
                throw new Error('Failed to get clients');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}
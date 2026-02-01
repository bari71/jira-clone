import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

interface UseGetCommentsProps {
    propertyId: string;
}

export const useGetComments = ({ propertyId }: UseGetCommentsProps) => {
    const query = useQuery({
        queryKey: ['comments', propertyId],
        queryFn: async () => {
            const response = await client.api.comments.$get({
                query: { propertyId }
            });

            if (!response.ok) {
                throw new Error('Failed to get comments');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}


import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";

interface UseGetAttachmentsProps {
    propertyId: string;
}

export const useGetAttachments = ({ propertyId }: UseGetAttachmentsProps) => {
    const query = useQuery({
        queryKey: ['attachments', propertyId],
        queryFn: async () => {
            const response = await client.api.attachments.$get({
                query: { propertyId }
            });

            if (!response.ok) {
                throw new Error('Failed to get attachments');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}


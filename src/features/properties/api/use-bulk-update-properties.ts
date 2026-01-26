import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.properties['bulk-update']['$post']>;
type ResponseType = InferResponseType<typeof client.api.properties['bulk-update']['$post'], 200>;

export const useBulkUpdateProperties = () => {
    const queryClient = useQueryClient();
    const router = useRouter();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ json }) => {
            const response = await client.api.properties['bulk-update']['$post']({ json }); // make a post request with json body
            
            if (!response.ok) {
                throw new Error('Failed to update properties');
            }

            return await response.json();
        },
        onSuccess: () => {
            toast.success('Properties updated successfully');

            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            toast.error('Failed to update properties');
        }
    })
    return mutation;
}

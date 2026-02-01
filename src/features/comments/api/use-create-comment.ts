import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.comments['$post']>;
type ResponseType = InferResponseType<typeof client.api.comments['$post'], 200>;

export const useCreateComment = () => {
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ json }) => {
            const response = await client.api.comments['$post']({ json });
            
            if (!response.ok) {
                throw new Error('Failed to create comment');
            }

            return await response.json();
        },
        onSuccess: (_, variables) => {
            toast.success('Comment added');
            if (variables?.json?.propertyId) {
                queryClient.invalidateQueries({ queryKey: ['comments', variables.json.propertyId] });
            }
        },
        onError: () => {
            toast.error('Failed to add comment');
        }
    })
    return mutation;
}


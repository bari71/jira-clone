import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.clients[':clientId']['$delete']>;
type ResponseType = InferResponseType<typeof client.api.clients[':clientId']['$delete'], 200>;

export const useDeleteClient = () => {
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ param }) => {
            const response = await client.api.clients[':clientId']['$delete']({ param }); // make a post request with json body
            
            if (!response.ok) {
                throw new Error('Failed to delete client');
            }

            return await response.json();
        },
        onSuccess: ({ data }) => {
            toast.success('Client deleted successfully');
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            queryClient.invalidateQueries({ queryKey: ['client', data.$id] });
        },
        onError: (error) => {
            toast.error('Failed to delete client');
        }
    })
    return mutation;
}

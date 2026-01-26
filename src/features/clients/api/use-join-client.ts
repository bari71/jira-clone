import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.clients[':clientId']['join']['$post']>;
type ResponseType = InferResponseType<typeof client.api.clients[':clientId']['join']['$post'], 200>;

export const useJoinClient = () => {
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ param, json }) => {
            const response = await client.api.clients[':clientId']['join']['$post']({ param, json }); // make a post request with json body
            
            if (!response.ok) {
                throw new Error('Failed to join client');
            }

            return await response.json();
        },
        onSuccess: ({ data }) => {
            toast.success('Joined client successfully');
            queryClient.invalidateQueries({ queryKey: ['clients'] });
            queryClient.invalidateQueries({ queryKey: ['client', data.$id] });
        },
        onError: (error) => {
            toast.error('Failed to join client');
        }
    })
    return mutation;
}

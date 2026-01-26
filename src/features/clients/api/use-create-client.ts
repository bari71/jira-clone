import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.clients['$post']>;
type ResponseType = InferResponseType<typeof client.api.clients['$post']>;

export const useCreateClient = () => {
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ form }) => {
            const response = await client.api.clients['$post']({ form }); // make a post request with json body
            
            if (!response.ok) {
                throw new Error('Failed to create client');
            }

            return await response.json();
        },
        onSuccess: () => {
            toast.success('Client created successfully');
            queryClient.invalidateQueries({ queryKey: ['clients'] });
        },
        onError: (error) => {
            toast.error('Failed to create client');
        }
    })
    return mutation;
}

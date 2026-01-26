import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.properties['$post']>;
type ResponseType = InferResponseType<typeof client.api.properties['$post'], 200>;

export const useCreateProperty = () => {
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ json }) => {
            const response = await client.api.properties['$post']({ json }); // make a post request with json body
            
            if (!response.ok) {
                throw new Error('Failed to create property');
            }

            return await response.json();
        },
        onSuccess: () => {
            toast.success('Property created successfully');
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
        onError: (error) => {
            toast.error('Failed to create property');
        }
    })
    return mutation;
}

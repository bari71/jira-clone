import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';
import { useRouter } from 'next/navigation';

type RequestType = InferRequestType<typeof client.api.clients[':clientId']['$patch']>;
type ResponseType = InferResponseType<typeof client.api.clients[':clientId']['$patch'], 200>;

export const useUpdateClient = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ form, param }) => {
            const response = await client.api.clients[':clientId']['$patch']({ form, param }); // make a post request with json body
            
            if (!response.ok) {
                throw new Error('Failed to create client');
            }

            return await response.json();
        },
        onSuccess: ({ data }) => {
            toast.success('Client updated successfully');

            queryClient.invalidateQueries({ queryKey: ['clients'] });
            queryClient.invalidateQueries({ queryKey: ['client', data.$id] });
        },
        onError: (error) => {
            toast.error('Failed to create client');
        }
    })
    return mutation;
}

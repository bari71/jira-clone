import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.properties[':propertyId']['$patch']>;
type ResponseType = InferResponseType<typeof client.api.properties[':propertyId']['$patch'], 200>;

export const useUpdateProperty = () => {
    const queryClient = useQueryClient();
    const router = useRouter();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ json, param }) => {
            const response = await client.api.properties[':propertyId']['$patch']({ json, param }); // make a post request with json body
            
            if (!response.ok) {
                throw new Error('Failed to update property');
            }

            return await response.json();
        },
        onSuccess: ({ data }) => {
            toast.success('Property updated successfully');

            queryClient.invalidateQueries({ queryKey: ['properties'] });
            queryClient.invalidateQueries({ queryKey: ['property', data.$id] });
        },
        onError: (error) => {
            toast.error('Failed to update property');
        }
    })
    return mutation;
}

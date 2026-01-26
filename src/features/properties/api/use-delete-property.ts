import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';
import { useRouter } from 'next/navigation';

type RequestType = InferRequestType<typeof client.api.properties[":propertyId"]["$delete"]>;
type ResponseType = InferResponseType<typeof client.api.properties[":propertyId"]["$delete"], 200>;

export const useDeleteProperty = () => {
    const router = useRouter(); 
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ param }) => {
            const response = await client.api.properties[":propertyId"]["$delete"]({ param }); 
            
            if (!response.ok) {
                throw new Error('Failed to delete property');
            }

            return await response.json();
        },
        onSuccess: ({ data }) => {
            toast.success('Property deleted successfully');
            queryClient.invalidateQueries({ queryKey: ['properties'] });
            queryClient.removeQueries({ queryKey: ['property', data.$id] });
        },
        onError: (error) => {
            toast.error('Failed to delete property');
        }
    })
    return mutation;
}

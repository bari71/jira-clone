import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.attachments['$post']>;
type ResponseType = InferResponseType<typeof client.api.attachments['$post'], 200>;

export const useCreateAttachment = () => {
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ form }) => {
            const response = await client.api.attachments['$post']({ form });
            
            if (!response.ok) {
                throw new Error('Failed to upload attachment');
            }

            return await response.json();
        },
        onSuccess: (_, variables) => {
            toast.success('Attachment uploaded');
            if (variables?.form?.propertyId) {
                queryClient.invalidateQueries({ queryKey: ['attachments', variables.form.propertyId] });
            }
        },
        onError: () => {
            toast.error('Failed to upload attachment');
        }
    })
    return mutation;
}


import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono';
import { toast } from 'sonner';

import { client } from '@/lib/rpc';

type RequestType = InferRequestType<typeof client.api.attachments[':attachmentId']['$delete']>;
type ResponseType = InferResponseType<typeof client.api.attachments[':attachmentId']['$delete'], 200>;

export const useDeleteAttachment = () => {
    const queryClient = useQueryClient();
    
    const mutation = useMutation<ResponseType, Error, RequestType>({
        mutationFn: async ({ param }) => {
            const response = await client.api.attachments[':attachmentId']['$delete']({ param });
            
            if (!response.ok) {
                throw new Error('Failed to delete attachment');
            }

            return await response.json();
        },
        onSuccess: (_, variables) => {
            toast.success('Attachment deleted');
            queryClient.invalidateQueries({ queryKey: ['attachments'] });
            if (variables?.param?.attachmentId) {
                // keep per-property lists in sync
                queryClient.invalidateQueries({ queryKey: ['attachments'] });
            }
        },
        onError: () => {
            toast.error('Failed to delete attachment');
        }
    })
    return mutation;
}


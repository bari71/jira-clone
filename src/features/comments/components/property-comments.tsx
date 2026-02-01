'use client';

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useGetComments } from "../api/use-get-comments";
import { useCreateComment } from "../api/use-create-comment";

interface PropertyCommentsProps {
    propertyId: string;
}

export const PropertyComments = ({ propertyId }: PropertyCommentsProps) => {
    const [value, setValue] = useState('');
    const { data, isLoading } = useGetComments({ propertyId });
    const { mutate, isPending } = useCreateComment();

    const onSubmit = () => {
        if (!value.trim()) return;
        mutate(
            { json: { propertyId, content: value.trim() } },
            {
                onSuccess: () => {
                    setValue('');
                }
            }
        );
    }

    return (
        <div className='p-4 border rounded-lg'>
            <div className='flex items-center justify-between'>
                <p className='text-lg font-semibold'>Comments</p>
            </div>
            <Separator className='my-4'/>
            <div className='flex flex-col gap-y-4'>
                <Textarea
                    placeholder="Write a comment..."
                    value={value}
                    rows={3}
                    onChange={(e) => setValue(e.target.value)}
                    disabled={isPending}
                />
                <Button
                    size='sm'
                    className="w-fit ml-auto"
                    onClick={onSubmit}
                    disabled={isPending || !value.trim()}
                >
                    {isPending ? 'Posting...' : 'Post Comment'}
                </Button>
            </div>
            <Separator className='my-6'/>
            {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading comments...</p>
            ) : (
                <div className="flex flex-col gap-y-4">
                    {data?.documents?.length ? (
                        data.documents.map((comment: any) => (
                            <div key={comment.$id} className="flex flex-col gap-y-1">
                                <div className="flex items-center gap-x-2 text-sm">
                                    <span className="font-medium">
                                        {comment.author?.name ?? 'Member'}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {formatDistanceToNow(new Date(comment.$createdAt), { addSuffix: true })}
                                    </span>
                                </div>
                                <p className="text-sm">{comment.content}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground">No comments yet.</p>
                    )}
                </div>
            )}
        </div>
    )
}


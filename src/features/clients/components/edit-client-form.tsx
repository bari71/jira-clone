'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { updateClientSchema } from "../schemas";
import { useCreateClient } from "../api/use-create-client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FormControl, Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRef } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeftIcon, CopyIcon, ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Client } from "../types";
import { useUpdateClient } from "../api/use-update-client";
import { useConfirm } from "@/hooks/use-confirm";
import { useDeleteClient } from "../api/use-delete-client";
import { toast } from "sonner";
import { useResetInviteCode } from "../api/use-reset-invite-code";

interface editClientForm {
    onCancel?: () => void,
    initialValues: Client;
}

export const EditClientForm = ({ onCancel, initialValues }: editClientForm) => {
    const router = useRouter();
    const form = useForm<z.infer<typeof updateClientSchema>>({
        resolver: zodResolver(updateClientSchema),
        defaultValues: {
            ...initialValues,
            image: initialValues.imageUrl ?? '',
        },
    });

    const { mutate, isPending } = useUpdateClient();
    const { mutate: deleteClient, isPending: isDeletingClient } = useDeleteClient();
    const { mutate: resetInviteCode, isPending: isResettingInviteCode } = useResetInviteCode();

    const [DeleteDialog, confirmDelete] = useConfirm('Delete Client', 'Are you sure you want to delete this client? This action cannot be undone.', 'destructive');
    const [ResetDialog, confirmReset] = useConfirm('Reset Invite Link', 'Are you sure you want to reset the invite link? This action cannot be undone.', 'destructive');
    
    const handleDelete = async () => {
        const result = await confirmDelete();
        if (!result) return;

        deleteClient({
            param: { clientId: initialValues.$id }
        }, {
            onSuccess: () => {
                window.location.href = '/';
            }
        })
    }

    const handleResetInviteCode = async () => {
        const result = await confirmReset();
        if (!result) return;

        resetInviteCode({
            param: { clientId: initialValues.$id }
        })
    }

    const handleCopyInviteLink = () => {
        navigator.clipboard.writeText(fullInviteLink)
            .then(() => toast.success('Invite link copied to clipboard'))
    }


    const inputRef = useRef<HTMLInputElement>(null);

    const onSubmit = (data: z.infer<typeof updateClientSchema>) => {
        const finalData = {
            ...data,
            image: data.image instanceof File ? data.image : '',
        }

        mutate({
            form: finalData,
            param: { clientId: initialValues.$id}
        });
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            form.setValue('image', file);
        }
    }

    const fullInviteLink = `${window.location.origin}/clients/${initialValues.$id}/join/${initialValues.inviteCode}`;


    return (
        <div className="flex flex-col gap-y-4">
            <DeleteDialog />
            <ResetDialog />
            <Card className="w-full h-full border-none shadow-none">
                <CardHeader className='flex flex-row items-center gap-x-4 p-7 space-y-0'>
                    <Button size='sm' variant='secondary' onClick={onCancel ? onCancel : () => router.push(`/clients/${initialValues.$id}`)}>
                    <ArrowLeftIcon className="size-4"/>
                        Back
                    </Button>
                    <CardTitle className='text-xl font-bold'>
                        {initialValues.name}
                    </CardTitle>
                </CardHeader>
                <div className="px-7">
                    <Separator />
                </div>
                <CardContent className="p-7">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                            <div className='flex flex-col gap-y-4'>
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                Client Name
                                            </FormLabel>
                                            <FormControl>
                                                <Input placeholder="Enter client name" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="image"
                                    render={({ field }) => (
                                        <div className="flex flex-col gap-y-2">
                                            <div className="flex items-center gap-x-5">
                                                {field.value ? (
                                                    <div className='size-[72px] relative rounded-md overflow-hidden'>
                                                        <Image
                                                            alt='Logo'
                                                            fill
                                                            className="object-cover"
                                                            src={
                                                                field.value instanceof File 
                                                                    ? URL.createObjectURL(field.value) 
                                                                    : field.value
                                                            }
                                                        />
                                                    </div>
                                                ) : (
                                                    <Avatar className="size-[72px]">
                                                        <AvatarFallback>
                                                            <ImageIcon className="size-[36px] text-neutral-400"/>
                                                        </AvatarFallback>
                                                    </Avatar>
                                                )}
                                                <div className="flex flex-col">
                                                    <p className="text-sm">Client Icon</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        JPG, PNG, SVG or JPEG, max 1mb
                                                    </p>
                                                    <input
                                                        className="hidden"
                                                        type="file"
                                                        accept=".jpg .png .jpeg .svg"
                                                        ref={inputRef}
                                                        disabled={isPending || isDeletingClient}
                                                        onChange={handleImageChange}
                                                    />
                                                    {field.value ? (
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="xs"
                                                            disabled={isPending}
                                                            className="w-fit mt-2"
                                                            onClick={() => {
                                                                field.onChange(null);
                                                                if (inputRef.current) {
                                                                    inputRef.current.value = '';
                                                                }
                                                            }}
                                                        >
                                                            Remove Image
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            type="button"
                                                            variant="teritary"
                                                            size="xs"
                                                            disabled={isPending}
                                                            className="w-fit mt-2"
                                                            onClick={() => inputRef.current?.click()}
                                                        >
                                                            Upload Image
                                                        </Button>
                                                    )}

                                                </div>
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>
                            <Separator className="my-7"/>
                            <div className="flex items-center justify-between">
                                <Button
                                    type="button"
                                    size="lg"
                                    variant="secondary"
                                    onClick={onCancel}
                                    disabled={isPending}
                                    className={cn(!onCancel && 'invisible')}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={isPending}
                                >
                                    Save Changes 
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>


            <Card className="w-full h-full border-none shadow-none">
                <CardContent className="p-7">
                    <div className="flex flex-col">
                        <h3 className="font-bold">Invite Members</h3>
                        <p className="text-sm text-muted-foreground">
                            Use the invite link below to invite members to your client.
                        </p>
                        <div className='mt-4'>
                            <div className='flex items-center gap-x-2'>
                                <Input disabled value={fullInviteLink} />
                                <Button
                                    onClick={handleCopyInviteLink}
                                    variant='secondary'
                                    className="size-12"
                                >
                                    <CopyIcon className="size-5"/>
                                </Button>
                            </div>

                        </div>
                        <Separator className='mt-7'/>
                        <Button
                            className="mt-6 w-fit ml-auto"
                            size='sm'
                            variant='destructive'
                            type='button'
                            disabled={isPending || isResettingInviteCode}
                            onClick={handleResetInviteCode}
                        >
                            Reset Invite Link
                        </Button>

                    </div>
                </CardContent>
            </Card>




            <Card className="w-full h-full border-none shadow-none">
                <CardContent className="p-7">
                    <div className="flex flex-col">
                        <h3 className="font-bold">Danger Zone</h3>
                        <p className="text-sm text-muted-foreground">
                            Deleting your client will remove all associated data and cannot be undone.
                        </p>
                        <Separator className='mt-7'/>
                        <Button
                            className="mt-6 w-fit ml-auto"
                            size='sm'
                            variant='destructive'
                            type='button'
                            disabled={isPending}
                            onClick={handleDelete}
                        >
                            Delete Client
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { createClientSchema } from "../schemas";
import { useCreateClient } from "../api/use-create-client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FormControl, Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CopyIcon, ExternalLinkIcon, ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Client } from "../types";
import { toast } from "sonner";

interface CreateClientFormProps {
    onCancel?: () => void;
}

export const CreateClientForm = ({ onCancel }: CreateClientFormProps) => {
    const router = useRouter();
    const [createdClient, setCreatedClient] = useState<Client | null>(null);
    const form = useForm<z.infer<typeof createClientSchema>>({
        resolver: zodResolver(createClientSchema),
        defaultValues: {
            name: '',
        },
    });

    const { mutate, isPending } = useCreateClient();

    const inputRef = useRef<HTMLInputElement>(null);

    const onSubmit = (data: z.infer<typeof createClientSchema>) => {
        const finalData = {
            ...data,
            image: data.image instanceof File ? data.image : '',
        }

        mutate({ form: finalData }, {
            onSuccess: ({ data }) => {
                form.reset();
                setCreatedClient(data);
            }
        });
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            form.setValue('image', file);
        }
    }

    const inviteLink = useMemo(() => {
        if (!createdClient) return '';
        return `${window.location.origin}/clients/${createdClient.$id}/join/${createdClient.inviteCode}`;
    }, [createdClient]);

    const handleCopyInviteLink = () => {
        if (!inviteLink) return;
        navigator.clipboard.writeText(inviteLink).then(() => {
            toast.success('Invite link copied to clipboard');
        });
    }

    const handleOpenClient = () => {
        if (!createdClient) return;
        router.push(`/clients/${createdClient.$id}`);
    }

    return (
        <div className="flex flex-col gap-y-4">
            <Card className="w-full h-full border-none shadow-none">
                <CardHeader className='flex p-7'>
                    <CardTitle className='text-xl font-bold'>
                        Create a new client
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
                                                        disabled={isPending}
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
                                    Create Client
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            {createdClient && (
                <Card className="w-full h-full border-none shadow-none">
                    <CardContent className="p-7">
                        <div className="flex flex-col">
                            <h3 className="font-bold">Invite Members</h3>
                            <p className="text-sm text-muted-foreground">
                                Copy the invite link below to share this client with others.
                            </p>
                            <div className='mt-4'>
                                <div className='flex items-center gap-x-2'>
                                    <Input disabled value={inviteLink} />
                                    <Button
                                        onClick={handleCopyInviteLink}
                                        variant='secondary'
                                        className="size-12"
                                    >
                                        <CopyIcon className="size-5"/>
                                    </Button>
                                </div>
                            </div>
                            <Button
                                className="mt-6 w-fit ml-auto"
                                size='sm'
                                variant='secondary'
                                type='button'
                                onClick={handleOpenClient}
                            >
                                <ExternalLinkIcon className="size-4 mr-2" />
                                Open Client
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
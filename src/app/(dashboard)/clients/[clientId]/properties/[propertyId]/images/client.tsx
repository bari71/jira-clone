'use client';

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, ImageIcon, Trash2, Upload } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PageLoader } from "@/components/page-loader";
import { PageError } from "@/components/page-error";
import { useGetAttachments } from "@/features/attachments/api/use-get-attachments";
import { useCreateAttachment } from "@/features/attachments/api/use-create-attachment";
import { useDeleteAttachment } from "@/features/attachments/api/use-delete-attachment";
import { usePropertyId } from "@/features/properties/hooks/use-property-id";
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { useGetProperty } from "@/features/properties/api/use-get-property";
import { useConfirm } from "@/hooks/use-confirm";

const formatSize = (bytes: number) => {
    if (!bytes && bytes !== 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

export const ImagesClient = () => {
    const propertyId = usePropertyId();
    const clientId = useClientId();
    const { data: property, isLoading: isLoadingProperty } = useGetProperty({ propertyId });
    const { data, isLoading } = useGetAttachments({ propertyId });
    const { mutate: createAttachment, isPending } = useCreateAttachment();
    const { mutate: deleteAttachment, isPending: isDeleting } = useDeleteAttachment();
    const [ConfirmDialog, confirm] = useConfirm(
        "Delete image",
        "This will permanently remove the image.",
        "destructive"
    );

    const images = useMemo(() => {
        const attachments = data?.documents ?? [];
        return attachments.filter((att: any) => att.fileType?.startsWith('image/'));
    }, [data]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        if (files.length === 0) return;

        files.forEach((file) => {
            createAttachment({ form: { propertyId, file } });
        });

        e.target.value = '';
    };

    const handleDelete = async (attachmentId: string) => {
        const ok = await confirm();
        if (!ok) return;
        deleteAttachment({ param: { attachmentId } });
    };

    if (isLoading || isLoadingProperty) {
        return <PageLoader />;
    }

    if (!property) {
        return <PageError message="Property not found" />;
    }

    return (
        <div className="flex flex-col">
            <ConfirmDialog />
            
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-x-4">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={`/clients/${clientId}/properties/${propertyId}`}>
                            <ArrowLeft className="size-4 mr-2" />
                            Back
                        </Link>
                    </Button>
                    <div className="flex items-center gap-x-2">
                        <div className="size-8 rounded-md bg-blue-500/10 flex items-center justify-center">
                            <ImageIcon className="size-4 text-blue-500" />
                        </div>
                        <h1 className="text-lg font-semibold">Images</h1>
                    </div>
                </div>
                <div>
                    <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => document.getElementById('upload-images')?.click()}
                    >
                        <Upload className="size-4 mr-2" />
                        Upload
                    </Button>
                    <input
                        id="upload-images"
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                        disabled={isPending}
                    />
                </div>
            </div>

            <Separator className="my-6" />

            {/* Grid */}
            {images.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                        <ImageIcon className="size-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No images uploaded yet</p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        disabled={isPending}
                        onClick={() => document.getElementById('upload-images')?.click()}
                    >
                        <Upload className="size-4 mr-2" />
                        Upload your first image
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {images.map((attachment: any) => (
                        <div
                            key={attachment.$id}
                            className="group relative aspect-square rounded-lg border overflow-hidden bg-muted"
                        >
                            <img
                                src={attachment.url}
                                alt={attachment.fileName}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                                <div className="flex justify-end">
                                    <Button
                                        size="icon"
                                        variant="destructive"
                                        className="size-8"
                                        disabled={isDeleting}
                                        onClick={() => handleDelete(attachment.$id)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                                <div className="text-white">
                                    <p className="text-sm font-medium truncate">{attachment.fileName}</p>
                                    <p className="text-xs text-white/70">
                                        {formatSize(attachment.fileSize)} · {formatDistanceToNow(new Date(attachment.$createdAt), { addSuffix: true })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};


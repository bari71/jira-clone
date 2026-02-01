'use client';

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Trash2, Upload, ExternalLink } from "lucide-react";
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

export const FilesClient = () => {
    const propertyId = usePropertyId();
    const clientId = useClientId();
    const { data: property, isLoading: isLoadingProperty } = useGetProperty({ propertyId });
    const { data, isLoading } = useGetAttachments({ propertyId });
    const { mutate: createAttachment, isPending } = useCreateAttachment();
    const { mutate: deleteAttachment, isPending: isDeleting } = useDeleteAttachment();
    const [ConfirmDialog, confirm] = useConfirm(
        "Delete file",
        "This will permanently remove the file.",
        "destructive"
    );

    const files = useMemo(() => {
        const attachments = data?.documents ?? [];
        return attachments.filter((att: any) => 
            !att.fileType?.startsWith('image/') && 
            !att.fileType?.startsWith('video/')
        );
    }, [data]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const filesToUpload = Array.from(e.target.files ?? []);
        if (filesToUpload.length === 0) return;

        filesToUpload.forEach((file) => {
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
                        <div className="size-8 rounded-md bg-orange-500/10 flex items-center justify-center">
                            <FileText className="size-4 text-orange-500" />
                        </div>
                        <h1 className="text-lg font-semibold">Files</h1>
                    </div>
                </div>
                <div>
                    <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => document.getElementById('upload-files')?.click()}
                    >
                        <Upload className="size-4 mr-2" />
                        Upload
                    </Button>
                    <input
                        id="upload-files"
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                        disabled={isPending}
                    />
                </div>
            </div>

            <Separator className="my-6" />

            {/* List */}
            {files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                        <FileText className="size-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">No files uploaded yet</p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        disabled={isPending}
                        onClick={() => document.getElementById('upload-files')?.click()}
                    >
                        <Upload className="size-4 mr-2" />
                        Upload your first file
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    {files.map((attachment: any) => (
                        <div
                            key={attachment.$id}
                            className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                        >
                            <div className="flex items-center gap-x-4">
                                <div className="size-12 rounded-lg bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                                    <FileText className="size-6 text-orange-500" />
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <p className="font-medium truncate">{attachment.fileName}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatSize(attachment.fileSize)} · {formatDistanceToNow(new Date(attachment.$createdAt), { addSuffix: true })}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-x-2">
                                <Button
                                    size="icon"
                                    variant="outline"
                                    asChild
                                >
                                    <a href={attachment.url} target="_blank" rel="noreferrer">
                                        <ExternalLink className="size-4" />
                                    </a>
                                </Button>
                                <Button
                                    size="icon"
                                    variant="destructive"
                                    disabled={isDeleting}
                                    onClick={() => handleDelete(attachment.$id)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};


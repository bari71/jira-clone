'use client';

import { useMemo } from "react";
import Link from "next/link";
import { ChevronRight, ImageIcon, FileText, Video } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { useGetAttachments } from "../api/use-get-attachments";
import { useClientId } from "@/features/clients/hooks/use-client-id";

interface PropertyAttachmentsProps {
    propertyId: string;
}

export const PropertyAttachments = ({ propertyId }: PropertyAttachmentsProps) => {
    const clientId = useClientId();
    const { data, isLoading } = useGetAttachments({ propertyId });

    const attachments = useMemo(() => data?.documents ?? [], [data]);

    const counts = useMemo(() => {
        const images = attachments.filter((att: any) => att.fileType?.startsWith('image/')).length;
        const videos = attachments.filter((att: any) => att.fileType?.startsWith('video/')).length;
        const files = attachments.filter((att: any) => 
            !att.fileType?.startsWith('image/') && 
            !att.fileType?.startsWith('video/')
        ).length;
        return { images, videos, files };
    }, [attachments]);

    const categories = [
        {
            key: 'images',
            label: 'Images',
            count: counts.images,
            icon: ImageIcon,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10',
            href: `/clients/${clientId}/properties/${propertyId}/images`,
        },
        {
            key: 'files',
            label: 'Files',
            count: counts.files,
            icon: FileText,
            color: 'text-orange-500',
            bg: 'bg-orange-500/10',
            href: `/clients/${clientId}/properties/${propertyId}/files`,
        },
        {
            key: 'videos',
            label: 'Videos',
            count: counts.videos,
            icon: Video,
            color: 'text-purple-500',
            bg: 'bg-purple-500/10',
            href: `/clients/${clientId}/properties/${propertyId}/videos`,
        },
    ];

    return (
        <div className='p-4 border rounded-lg'>
            <div className='flex items-center justify-between'>
                <p className='text-lg font-semibold'>Attachments</p>
                <p className='text-sm text-muted-foreground'>
                    {isLoading ? '...' : `${attachments.length} total`}
                </p>
            </div>
            <Separator className='my-4'/>
            <div className="flex flex-col gap-2">
                {categories.map((category) => (
                    <Link
                        key={category.key}
                        href={category.href}
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50 transition-colors group"
                    >
                        <div className="flex items-center gap-x-3">
                            <div className={`size-10 rounded-lg ${category.bg} flex items-center justify-center`}>
                                <category.icon className={`size-5 ${category.color}`} />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-medium">{category.label}</span>
                                <span className="text-sm text-muted-foreground">
                                    {isLoading ? '...' : `${category.count} ${category.count === 1 ? 'item' : 'items'}`}
                                </span>
                            </div>
                        </div>
                        <ChevronRight className="size-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </Link>
                ))}
            </div>
        </div>
    );
};

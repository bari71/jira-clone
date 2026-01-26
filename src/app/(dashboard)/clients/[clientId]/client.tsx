'use client';

import { Analytics } from "@/components/analytics";
import { PageError } from "@/components/page-error";
import { PageLoader } from "@/components/page-loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { MemberAvatar } from "@/features/members/components/member-avatar";
import { Member } from "@/features/members/types";
import { useGetProperties } from "@/features/properties/api/use-get-properties";
import { useCreatePropertyModal } from "@/features/properties/hooks/use-create-property-modal";
import { Property } from "@/features/properties/types";
import { useGetClientAnalytics } from "@/features/clients/api/use-get-client-analytics";
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { Separator } from "@radix-ui/react-separator";
import { formatDistanceToNow } from "date-fns";
import { CalendarIcon, PlusIcon, SettingsIcon } from "lucide-react";
import Link from "next/link";

export const ClientIdClient = () => {
    const clientId = useClientId();
    
    const { data: analytics, isLoading: isLoadingAnalytics } = useGetClientAnalytics({ clientId });
    const { data: properties, isLoading: isLoadingProperties } = useGetProperties({ clientId });
    const { data: members, isLoading: isLoadingMembers } = useGetMembers({ clientId});

    const isLoading = isLoadingAnalytics || isLoadingProperties || isLoadingMembers;

    if (isLoading) {
        return <PageLoader/>
    }

    if (!analytics || !properties || !members) {
        return <PageError message="Failed to load client data" />
    }

    return (
        <div className='h-full flex flex-col space-y-4'>
            <Analytics data={analytics} />
            <div className='grid grid-cols-1 xl:grid-cols-2 gap-4'>
                <PropertyList data={properties.documents} total={properties.total} />
                <MembersList data={members.documents} total={members.total} />
            </div>
        </div>
    )
}

interface PropertyListProps {
    data: Property[];
    total: number;
}
export const PropertyList = ({ data, total }: PropertyListProps) => {
    const { open: CreateProperty } = useCreatePropertyModal();
    const clientId = useClientId();

    return (
        <div className='flex flex-col gap-y-4 col-span-1'>
             <div className='bg-muted rounded-lg p-4'>
                <div className='flex items-center justify-between'>
                    <p className='text-lg font-semibold'>
                        Properties ({total})
                    </p>
                    <Button variant='muted' size='icon' onClick={CreateProperty}>
                        <PlusIcon className='size-4 text-neutral-400'/>
                    </Button>
                </div>
                <Separator className='my-4'/>
                <ul className='flex flex-col gap-y-4'>
                    {data.map((property) => (
                        <li key={property.$id}>
                            <Link href={`/clients/${clientId}/properties/${property.$id}`}>
                                <Card className='shadow-none rounded-lg hover:opacity-75 transition'>
                                    <CardContent className='p-4'>
                                        <p className='text-lg font-medium truncate'>{property.name}</p>
                                        <div className='flex items-center gap-x-2'>
                                            <p>{property.assignee?.name ?? "Unassigned"}</p>
                                            <div className='size-1 rounded-full bg-neutral-300'/>
                                            <div className='text-sm text-muted-foreground flex items-center'>
                                                <CalendarIcon className='size-3 mr-1'/>
                                                <span className="truncate">
                                                    {formatDistanceToNow(new Date(property.dueDate))}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </li>
                    ))}
                    <li className='text-sm text-muted-foreground text-center hidden first-of-type:block'>
                        No properties found
                    </li>
                </ul>
                <Button variant='muted' className='mt-4 w-full' asChild>
                    <Link href={`/clients/${clientId}/properties`}>
                        Show all
                    </Link>
                </Button>
             </div>
        </div>
    )
}


interface MembesrListProps {
    data: Member[];
    total: number;
}
export const MembersList = ({ data, total }: MembesrListProps) => {
    const clientId = useClientId();

    return (
        <div className='flex flex-col gap-y-4 col-span-1'>
             <div className='bg-white border rounded-lg p-4'>
                <div className='flex items-center justify-between'>
                    <p className='text-lg font-semibold'>
                        Members ({total})
                    </p>
                    <Button variant='secondary' size='icon' asChild>
                        <Link href={`/clients/${clientId}/members`}>
                            <SettingsIcon className='size-4 text-neutral-400'/>
                        </Link>
                    </Button>
                </div>
                <Separator className='my-4'/>
                <ul className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {data.map((member) => (
                        <li key={member.$id}>
                            <Card className='shadow-none rounded-lg overflow-hidden'>
                                <CardContent className='p-3 flex flex-col items-center gap-x-2'>
                                    <MemberAvatar
                                        className='size-12'
                                        name={member.name}
                                    />
                                    <div className='flex flex-col items-center overflow-hidden'>
                                        <p className='text-lg font-medium line-clamp-1'>
                                            {member.name}
                                        </p>
                                        <p className='text-sm text-muted-foreground line-clamp-1'>
                                            {member.email}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </li>
                    ))}
                    <li className='text-sm text-muted-foreground text-center hidden first-of-type:block'>
                        No members found
                    </li>
                </ul>
             </div>
        </div>
    )
}

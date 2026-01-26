import { PropertyStatus } from "../types";
import { cn } from "@/lib/utils";
import { MemberAvatar } from "@/features/members/components/member-avatar";
import { useRouter } from "next/navigation";
import { useClientId } from "@/features/clients/hooks/use-client-id";

interface EventCardProps {
    title: string;
    assignee: any;
    status: PropertyStatus;
    id: string;
};

const statusColorMap: Record<PropertyStatus, string> = {
    [PropertyStatus.BACKLOG]: 'border-l-pink-500',
    [PropertyStatus.TODO]: 'border-l-red-500',
    [PropertyStatus.IN_PROGRESS]: 'border-l-yellow-500',
    [PropertyStatus.IN_REVIEW]: 'border-l-blue-500',
    [PropertyStatus.DONE]: 'border-l-emerald-500',
}

export const EventCard = ({ title, assignee, status, id }: EventCardProps) => {
    const clientId = useClientId();
    const router = useRouter();

    const onClick = (
        e: React.MouseEvent<HTMLDivElement>
    ) => {
        e.stopPropagation();
        router.push(`/clients/${clientId}/properties/${id}`);
    }

    return (
        <div className='px-2'>
            <div onClick={onClick} className={cn(
                'p-1.5 text-xs bg-white text-primary border rounded-md border-l-4 flex flex-col gap-y-1.5 cursor-pointer hover:opacity-75 transition',
                statusColorMap[status]
            )}>
                <p>{title}</p>
                <div className="flex items-center gap-x-1">
                    <MemberAvatar
                        name={assignee?.name}
                    />
                </div>
            </div>
        </div>
    )
}
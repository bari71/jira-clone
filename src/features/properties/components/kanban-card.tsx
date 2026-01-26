import { MoreHorizontal } from "lucide-react";
import { Property } from "../types";
import { PropertyActions } from "./property-actions";
import { Separator } from "@/components/ui/separator";
import { MemberAvatar } from "@/features/members/components/member-avatar";
import { PropertyDate } from "./property-date";

interface KanbanCardProps {
    property: Property;
}

export const KanbanCard = ({ property }: KanbanCardProps) => {
    return (
        <div className='bg-white p-2.5 mb-1.5 rounded shadow-sm space-y-3'>
            <div className='flex items-start justify-between gap-x-2'>
                <p className='text-sm line-clamp-2'>{property.name}</p>
                <PropertyActions id={property.$id}>
                    <MoreHorizontal className='size-[18px] stroke-1 shrink-0 text-neutral-700 hover:opacity-75 transition'/>
                </PropertyActions>
            </div>
            <Separator/>
            <div className='flex items-center gap-x-1.5'>
                <MemberAvatar
                    name={property.assignee.name}
                    fallbackClassName='text-[10px]'
                />
                <div className='size-1 rounded-full bg-neutral-300'/>
                <PropertyDate value={property.dueDate} className='text-xs'/>
            </div>
        </div>
    )
}
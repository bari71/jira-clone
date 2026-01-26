import {
    CircleCheckIcon,
    CircleDashedIcon,
    CircleDotDashedIcon,
    CircleDotIcon,
    CircleIcon,
    PlusIcon,
} from "lucide-react"

import { snakeCaseToTitleCase } from "@/lib/utils";
import { PropertyStatus } from "../types";
import { Button } from "@/components/ui/button";
import { useCreatePropertyModal } from "../hooks/use-create-property-modal";

interface KanbanColumnHeaderProps {
    board: PropertyStatus;
    propertyCount: number;
}

const statusIconMap: Record<PropertyStatus, React.ReactNode> = {
    [PropertyStatus.BACKLOG]: (
        <CircleDashedIcon className='size-[18px] text-pink-400'/>
    ),
    [PropertyStatus.TODO]: (
        <CircleIcon className='size-[18px] text-red-400'/>
    ),
    [PropertyStatus.IN_PROGRESS]: (
        <CircleDotDashedIcon className='size-[18px] text-yellow-400'/>
    ),
    [PropertyStatus.IN_REVIEW]: (
        <CircleDotIcon className='size-[18px] text-blue-400'/>
    ),
    [PropertyStatus.DONE]: (
        <CircleCheckIcon className='size-[18px] text-emerald-400'/>
    ),
}

export const KanbanColumnHeader = ({ board, propertyCount }: KanbanColumnHeaderProps) => {
    const { open } = useCreatePropertyModal();
    const icon = statusIconMap[board];

    return (
        <div className='px-2 py-1.5 flex items-center justify-between'>
            <div className='flex items-center gap-x-2'>
                {icon}
                <h2 className='text-sm font-medium'>
                    {snakeCaseToTitleCase(board)}
                </h2>
                <div className='size-5 flex items-center justify-center rounded-md bg-neutral-200 text-xs text-neutral-700 font-medium'>
                    {propertyCount}
                </div>
            </div>
            <Button onClick={open} variant='ghost' size='icon' className='size-5'>
                <PlusIcon className='size-4 text-neutral-500'/>
            </Button>
        </div>
    )
};
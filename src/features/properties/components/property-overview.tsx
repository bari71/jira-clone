import { PencilIcon } from "lucide-react";
import { Property } from "../types";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { OverviewProperty } from "./overview-property";
import { MemberAvatar } from "@/features/members/components/member-avatar";
import { PropertyDate } from "./property-date";
import { snakeCaseToTitleCase } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useEditPropertyModal } from "../hooks/use-edit-property-modal";

interface PropertyOverviewProps {
    property: Property;
}

export const PropertyOverview = ({ property }: PropertyOverviewProps) => {
    const { open } = useEditPropertyModal();

    return (
        <div className='flex flex-col gap-y-4 col-span-1'>
            <div className='bg-muted rounded-lg p-4'>
                <div className='flex items-center justify-between'>
                    <p className='text-lg font-semibold'>Overview</p>
                    <Button onClick={() => open(property.$id)} size='sm' variant='secondary'>
                        <PencilIcon className='size-4 mr-2'/>
                        Edit
                    </Button>
                </div>
                <Separator className='my-4'/>
                <div className='flex flex-col gap-y-4'>
                    <OverviewProperty label='Assignee'>
                        <MemberAvatar
                            name={property.assignee.name}
                            className='size-6'
                        />
                        <p className='text-sm font-medium'>{property.assignee.name}</p>
                    </OverviewProperty>
                    <OverviewProperty label='Due Date'>
                        <PropertyDate value={property.dueDate} className="text-sm font-medium"/>
                    </OverviewProperty>
                    <OverviewProperty label='Status'>
                        <Badge variant={property.status}>
                            {snakeCaseToTitleCase(property.status)}
                        </Badge>
                    </OverviewProperty>
                </div>
            </div>
        </div>
    )
}
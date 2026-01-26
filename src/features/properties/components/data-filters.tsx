import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { ListChecksIcon, UserIcon } from "lucide-react";
import { PropertyStatus } from "../types";
import { usePropertyFilters } from "../hooks/use-property-filters";
import { DatePicker } from "@/components/ui/date-picker";
export const DataFilters = () => {
    const clientId = useClientId();

    const { data: members, isLoading: isLoadingMembers } = useGetMembers({ clientId });

    const isLoading = isLoadingMembers;
    const memberOptions = members?.documents.map((member) => ({
        label: member.name,
        value: member.$id,
    }));

    const [{
        status,
        assigneeId,
        dueDate,
    }, setFilters] = usePropertyFilters();

    const onStatusChange = (value: string) => {
        if (value === "all") {
            setFilters({ status: null });
        } else {
            setFilters({ status: value as PropertyStatus });
        }
    }

    const onAssigneeChange = (value: string) => {
        if (value === "all") {
            setFilters({ assigneeId: null });
        } else {
            setFilters({ assigneeId: value });
        }
    }

    if (isLoading) return null;

    return (
        <div className='flex flex-col lg:flex-row gap-2'>
            <Select
                defaultValue={status ?? undefined}
                onValueChange={(value) => onStatusChange(value)}
            >
                <SelectTrigger className='w-full lg:w-auto h-8'>
                    <div className="flex itemcs-center pr-2">
                        <ListChecksIcon className="size-4 mr-2"/>
                        <SelectValue placeholder="All statuses"/>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectSeparator />
                    <SelectItem value={PropertyStatus.BACKLOG}>Backlog</SelectItem>
                    <SelectItem value={PropertyStatus.IN_PROGRESS}>In progress</SelectItem>
                    <SelectItem value={PropertyStatus.IN_REVIEW}>In Review</SelectItem>
                    <SelectItem value={PropertyStatus.DONE}>Done</SelectItem>
                    <SelectItem value={PropertyStatus.TODO}>Todo</SelectItem>
                </SelectContent>
            </Select>

            <Select
                defaultValue={assigneeId ?? undefined}
                onValueChange={(value) => onAssigneeChange(value)}
            >
                <SelectTrigger className='w-full lg:w-auto h-8'>
                    <div className="flex itemcs-center pr-2">
                        <UserIcon className="size-4 mr-2"/>
                        <SelectValue placeholder="All assignees"/>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All assignees</SelectItem>
                    <SelectSeparator />
                    {memberOptions?.map((member) => (
                        <SelectItem key={member.value} value={member.value}>{member.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <DatePicker
                placeholder="Due date"
                className="h-8 w-full lg:w-auto"
                value={dueDate ? new Date(dueDate) : undefined}
                onChange={(date) => {
                    setFilters({ dueDate: date ? date.toISOString() : null });
                }}
            />
        </div>
    )
}
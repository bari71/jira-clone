import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useWorkspaceId } from "@/features/workspaces/hooks/use-workspace-id";
import { ListChecksIcon, UserIcon } from "lucide-react";
import { TaskStatus } from "../types";
import { useTaskFilters } from "../hooks/use-task-filters";
import { DatePicker } from "@/components/ui/date-picker";
export const DataFilters = () => {
    const workspaceId = useWorkspaceId();

    const { data: members, isLoading: isLoadingMembers } = useGetMembers({ workspaceId });

    const isLoading = isLoadingMembers;
    const memberOptions = members?.documents.map((member) => ({
        label: member.name,
        value: member.$id,
    }));

    const [{
        status,
        assigneeId,
        dueDate,
    }, setFilters] = useTaskFilters();

    const onStatusChange = (value: string) => {
        if (value === "all") {
            setFilters({ status: null });
        } else {
            setFilters({ status: value as TaskStatus });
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
                    <SelectItem value={TaskStatus.BACKLOG}>Backlog</SelectItem>
                    <SelectItem value={TaskStatus.IN_PROGRESS}>In progress</SelectItem>
                    <SelectItem value={TaskStatus.IN_REVIEW}>In Review</SelectItem>
                    <SelectItem value={TaskStatus.DONE}>Done</SelectItem>
                    <SelectItem value={TaskStatus.TODO}>Todo</SelectItem>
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
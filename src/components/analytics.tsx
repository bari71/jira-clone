import { WorkspaceAnalyticsResponseType } from "@/features/workspaces/api/use-get-workspace-analytics"
import { ScrollArea, ScrollBar } from "./ui/scroll-area"
import { AnalyticsCard } from "./ui/analytics-card"

export const Analytics = ({ data }: WorkspaceAnalyticsResponseType) => {
    return (
        <ScrollArea className="border rounded-lg w-full whitespace-nowrap shrink-0">
            <div className='w-full flex flex-row'>
                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Total Tasks"
                        value={data.taskCount.toString()}
                        variant={data.taskDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.taskDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Assigned Tasks"
                        value={data.assignedTaskCount.toString()}
                        variant={data.assignedTaskDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.assignedTaskDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Completed Tasks"
                        value={data.completedTaskCount.toString()}
                        variant={data.completedTaskDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.completedTaskDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Overdue Tasks"
                        value={data.overdueTaskCount.toString()}
                        variant={data.overdueTaskDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.overdueTaskDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Incomplete Tasks"
                        value={data.incompleteTaskCount.toString()}
                        variant={data.incompleteTaskDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.incompleteTaskDifference}
                    />
                </div>
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    )
}
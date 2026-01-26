import { ClientAnalyticsResponseType } from "@/features/clients/api/use-get-client-analytics"
import { ScrollArea, ScrollBar } from "./ui/scroll-area"
import { AnalyticsCard } from "./ui/analytics-card"

export const Analytics = ({ data }: ClientAnalyticsResponseType) => {
    return (
        <ScrollArea className="border rounded-lg w-full whitespace-nowrap shrink-0">
            <div className='w-full flex flex-row'>
                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Total Properties"
                        value={data.propertyCount.toString()}
                        variant={data.propertyDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.propertyDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Assigned Properties"
                        value={data.assignedPropertyCount.toString()}
                        variant={data.assignedPropertyDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.assignedPropertyDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Completed Properties"
                        value={data.completedPropertyCount.toString()}
                        variant={data.completedPropertyDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.completedPropertyDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Overdue Properties"
                        value={data.overduePropertyCount.toString()}
                        variant={data.overduePropertyDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.overduePropertyDifference}
                    />
                </div>

                <div className='flex items-center flex-1'>
                    <AnalyticsCard
                        title="Incomplete Properties"
                        value={data.incompletePropertyCount.toString()}
                        variant={data.incompletePropertyDifference > 0 ? 'up' : 'down'}
                        increaseValue={data.incompletePropertyDifference}
                    />
                </div>
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    )
}
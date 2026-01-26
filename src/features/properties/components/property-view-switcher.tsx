"use client";

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader, PlusIcon } from "lucide-react"
import { useCreatePropertyModal } from "../hooks/use-create-property-modal"
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { useGetProperties } from "../api/use-get-properties";
import { useQueryState } from "nuqs";
import { DataFilters } from "./data-filters";
import { usePropertyFilters } from "../hooks/use-property-filters";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { DataKanban } from "./data-kanban";
import { useCallback } from "react";
import { PropertyStatus } from "../types";
import { useBulkUpdateProperties } from "../api/use-bulk-update-properties";
import { DataCalendar } from "./data-calendar";
export const PropertyViewSwitcher = () => {
    const [{
        status,
        assigneeId,
        dueDate,
    }] = usePropertyFilters();

    const [view, setView] = useQueryState('property-view', {
        defaultValue: 'table'
    });


    const clientId = useClientId();
    const { data: properties, isLoading: isLoadingProperties } = useGetProperties({ clientId, status, assigneeId, dueDate });
    const { open } = useCreatePropertyModal();

    const { mutate: bulkUpdate } = useBulkUpdateProperties();


    const onKanbanChange = useCallback((
        properties: { $id: string, status: PropertyStatus; position: number; }[]
    ) => {
        bulkUpdate({ json: { properties }, });
    }, [bulkUpdate])

    return (
        <Tabs
            defaultValue={view}
            onValueChange={setView}
            className="flex-1 w-full border rounded-lg"
        >
            <div className="h-full flex flex-col overflow-auto p-4">
                <div className="flex flex-col gap-y-2 lg:flex-row justify-between items-center">
                    <TabsList className="w-full lg:w-auto">
                        <TabsTrigger
                            className="h-8 w-full lg:w-auto"
                            value="table"
                        >
                            Table
                        </TabsTrigger>
                        <TabsTrigger
                            className="h-8 w-full lg:w-auto"
                            value="kanban"
                        >
                            Kanban
                        </TabsTrigger>
                        <TabsTrigger
                            className="h-8 w-full lg:w-auto"
                            value="calender"
                        >
                            Calendar
                        </TabsTrigger>
                    </TabsList>
                    <Button size='sm' className='w-full lg:w-auto' onClick={open}>
                        <PlusIcon className="size-4 mr-2" />
                        New
                    </Button>
                </div>
                <Separator className="my-4"/>
                <DataFilters />
                <Separator className="my-4"/>
                {isLoadingProperties ? (
                    <div className="w-full border rounded-lg h-[200px] flex flex-col items-center justify-center">
                        <Loader className="size-5 animate-spin text-muted-foreground"/>
                    </div>
                ) : (
                    <>
                        <TabsContent value='table' className="mt-0">
                            <DataTable columns={columns} data={properties?.documents ?? []} />
                        </TabsContent>
                        <TabsContent value='kanban' className="mt-0">
                            <DataKanban onChange={onKanbanChange} data={properties?.documents ?? [] } />
                        </TabsContent>
                        <TabsContent value='calender' className="mt-0 h-full pb-4">
                            <DataCalendar data={properties?.documents ?? []}/>
                        </TabsContent>
                    </>
                )}
            </div>
        </Tabs>
        
    )
}
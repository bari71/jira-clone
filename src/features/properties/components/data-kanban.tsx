import { Property, PropertyStatus } from "../types";

import React, { useCallback, useEffect, useState } from "react";

import {
    DragDropContext,
    Droppable,
    Draggable,
    type DropResult,
} from "@hello-pangea/dnd"
import { KanbanColumnHeader } from "./kanban-column-header";
import { KanbanCard } from "./kanban-card";

type PropertiesState = {
    [key in PropertyStatus]: Property[];
}

const boards: PropertyStatus[] = [
    PropertyStatus.BACKLOG,
    PropertyStatus.TODO,
    PropertyStatus.IN_PROGRESS,
    PropertyStatus.IN_REVIEW,
    PropertyStatus.DONE,
]

interface DataKanbanProps {
    data: Property[];
    onChange: (properties: {$id: string, status: PropertyStatus; position: number; }[]) => void;
}

export const DataKanban = ({ data, onChange }: DataKanbanProps) => {
    const [properties, setProperties] = useState<PropertiesState>(() => {
        const initialProperties: PropertiesState = {
            [PropertyStatus.BACKLOG]: [],
            [PropertyStatus.TODO]: [],
            [PropertyStatus.IN_PROGRESS]: [],
            [PropertyStatus.IN_REVIEW]: [],
            [PropertyStatus.DONE]: [],
        }

        data.forEach((property) => {
            initialProperties[property.status].push(property);
        })

        Object.keys(initialProperties).forEach((status) => {
            initialProperties[status as PropertyStatus].sort((a, b) => a.position - b.position);
        })

        return initialProperties;
    })

    useEffect(() => {
        const newProperties: PropertiesState = {
            [PropertyStatus.BACKLOG]: [],
            [PropertyStatus.TODO]: [],
            [PropertyStatus.IN_PROGRESS]: [],
            [PropertyStatus.IN_REVIEW]: [],
            [PropertyStatus.DONE]: [],
        };

        data.forEach((property) => {
            newProperties[property.status].push(property)
        });

        Object.keys(newProperties).forEach((status) => {
            newProperties[status as PropertyStatus].sort((a, b) => a.position - b.position);
        })

        setProperties(newProperties);
    }, [data])

    const onDragEnd = useCallback((result: DropResult) => {
        if (!result.destination) return;

        const { source, destination } = result;
        const sourceStatus = source.droppableId as PropertyStatus;
        const destStatus = destination.droppableId as PropertyStatus;

        let updatesPayload: { $id: string, status: PropertyStatus; position: number; }[] = []

        setProperties((prevProperties) => {
            const newProperties = { ...prevProperties };

            const sourceColumn = [...newProperties[sourceStatus]];
            const [movedProperty] = sourceColumn.splice(source.index, 1);

            if (!movedProperty) {
                console.error('No property found in the source index');
                return prevProperties;
            }

            const updatedMovedProperty = sourceStatus !== destStatus ? { ...movedProperty, status: destStatus } : movedProperty;

            newProperties[sourceStatus] = sourceColumn;

            const destColumn = [...newProperties[destStatus]];

            destColumn.splice(destination.index, 0, updatedMovedProperty);

            newProperties[destStatus] = destColumn;

            updatesPayload = [];

            updatesPayload.push({
                $id: updatedMovedProperty.$id,
                status: destStatus,
                position: Math.min((destination.index + 1) * 1000, 1_000_000)
            });

            newProperties[destStatus].forEach((property,index) => {
                if (property && property.$id !== updatedMovedProperty.$id) {
                    const newPosition = Math.min((index + 1) * 1000, 1_000_000)
                    if (property.position !== newPosition) {
                        updatesPayload.push({
                            $id: property.$id,
                            status: destStatus,
                            position: newPosition
                        });
                    }
                }
            })

            if (sourceStatus !== destStatus) {
                newProperties[sourceStatus].forEach((property, index) => {
                    if (property) {
                        const newPosition = Math.min((index + 1) * 1000, 1_000_000);
                        if (property.position !== newPosition) {
                            updatesPayload.push({
                                $id: property.$id,
                                status: sourceStatus,
                                position: newPosition
                            });
                        }
                    }
                })
            }

            return newProperties;
        })

        onChange(updatesPayload);
    }, [onChange])

    
    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className='flex overflow-x-auto'>
                {boards.map((board) => {
                    return (
                        <div key={board} className='flex-1 mx-2 bg-muted p-1.5 rounded-md min-w-[200px]'>
                            <KanbanColumnHeader
                                board={board}
                                propertyCount={properties[board].length}
                            />
                            <Droppable droppableId={board}>
                                {(provided) => (
                                    <div
                                        {...provided.droppableProps}
                                        ref={provided.innerRef}
                                        className='min-h-[200px] py-1.5'
                                    >
                                        {properties[board].map((property, index) => (
                                            <Draggable
                                                key={property.$id}
                                                draggableId={property.$id}
                                                index={index}
                                            >
                                                {(provided) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                    >
                                                        <KanbanCard property={property}/>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>

                        </div>
                    )
                })}
            </div>
        </DragDropContext>
    )
}
'use client';

import { ArrowUpDown, MoreVertical } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Property } from "../types";
import { Button } from "@/components/ui/button";
import { MemberAvatar } from "@/features/members/components/member-avatar";
import { PropertyDate } from "./property-date";
import { Badge } from "@/components/ui/badge";
import { snakeCaseToTitleCase } from "@/lib/utils";
import { PropertyActions } from "./property-actions";

export const columns: ColumnDef<Property>[] = [
    {
        accessorKey: "name",
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Property Name
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            )
        },
        cell: ({ row }) => {
            const name = row.original.name;

            return (
                <p className="line-clamp-1">{name}</p>
            )
        },
    },
    {
        accessorKey: "Assignee",
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Assignee
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            )
        },
        cell: ({ row }) => {
            const assignee = row.original.assignee;

            return (
                <div className="flex items-center gap-x-2 text-sm font-medium">
                    <MemberAvatar
                        className="size-6"
                        name={assignee.name}
                        fallbackClassName="text-xs"
                    />
                    <p className="line-clamp-1">{assignee.name}</p>
                </div>
            )
        },
    },
    {
        accessorKey: "Due Date",
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Due Date
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            )
        },
        cell: ({ row }) => {
            const dueDate = row.original.dueDate;

            return <PropertyDate value={dueDate} />
        },
    },
    {
        accessorKey: "Status",
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              >
                Status
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            )
        },
        cell: ({ row }) => {
            const status = row.original.status;

            return <Badge variant={status}>{snakeCaseToTitleCase(status)}</Badge>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const id = row.original.$id;
            return (
                <PropertyActions id={id}>
                    <Button variant="ghost" className="size-8 p-0">
                        <MoreVertical className="size-4" />
                    </Button>
                </PropertyActions>
            )
        },
    }
];
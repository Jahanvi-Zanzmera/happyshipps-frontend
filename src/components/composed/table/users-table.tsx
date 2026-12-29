"use client";

import {
    ColumnDef,
    TableOptions,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";

import Loader from "../loader";
import { DataTable } from "./table";
import { TextFilter } from "./filters/text-filter";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuCheckboxItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Settings2 } from "lucide-react";
import { useState, useEffect } from "react";

interface UserTableProps<TData, TValue> extends Partial<TableOptions<TData>> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    isLoading?: boolean;
}

export function UserTable<TData, TValue>({
    columns,
    data,
    state,
    onRowSelectionChange,
    onColumnFiltersChange,
    onColumnVisibilityChange,
    manualFiltering,
    manualSorting,
    manualPagination,
    pageCount,
    rowCount,
    onPaginationChange,
    onSortingChange,
    isLoading,
}: UserTableProps<TData, TValue>) {
    const [isAdmin, setIsAdmin] = useState(false);
    const [selectedFilter, setSelectedFilter] = useState<'text'>('text');

    useEffect(() => {
        try {
            const currentUserStr = localStorage.getItem('currentUser');
            const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;
            setIsAdmin(currentUser?.role === 'ADMIN');
        } catch (error) {
            console.error("Error accessing localStorage:", error);
        }
    }, []);

    const table = useReactTable({
        data,
        columns,
        state: state,
        enableRowSelection: true,
        enableColumnResizing: true, // Enable column resizing
        columnResizeMode: "onChange", // Update column sizes as the user drags
        onSortingChange,
        onRowSelectionChange,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        manualFiltering,
        manualSorting,
        manualPagination,
        pageCount,
        onPaginationChange,
        rowCount,
    });

    return (
        <div className="space-y-4">
            <div className="flex sm:items-center flex-col sm:flex-row">
                <div className="basis-1 md:basis-1/3 p-[1px]">
                    {isAdmin ? (
                        <div className="flex gap-2">
                            <DropdownMenu>
                                {/* <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm">
                                        <Filter className="h-4 w-4 mr-2" />
                                        Search Filter
                                    </Button>
                                </DropdownMenuTrigger> */}
                                <DropdownMenuContent>
                                    <DropdownMenuCheckboxItem
                                        checked={selectedFilter === 'text'}
                                        onCheckedChange={() => setSelectedFilter('text')}
                                    >
                                        Search Filter
                                    </DropdownMenuCheckboxItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <TextFilter
                                column={table.getColumn('email')}
                                title="Search"
                                placeholder="Search Users..."
                            />
                        </div>
                    ) : (
                        <TextFilter
                            column={table.getColumn('email')}
                            title="Search"
                            placeholder="Search users..."
                        />
                    )}
                </div>
                <div className="sm:ml-auto flex flex-wrap sm:flex-nowrap flex-row items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="ml-auto">
                                <Settings2 className="h-4 w-4" />
                                <span className="ml-2">Columns</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {table
                                .getAllColumns()
                                .filter(column => column.getCanHide())
                                .map(column => (
                                    <DropdownMenuCheckboxItem
                                        key={column.id}
                                        className="capitalize"
                                        checked={column.getIsVisible()}
                                        onCheckedChange={(value) =>
                                            column.toggleVisibility(!!value)
                                        }
                                    >
                                        {column.id.replace(/-/g, ' ')}
                                    </DropdownMenuCheckboxItem>
                                ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            {isLoading ? (
                <Loader className="h-96" />
            ) : (
                <DataTable table={table} columns={columns} enablePagination={true} />
            )}
        </div>
    );
}

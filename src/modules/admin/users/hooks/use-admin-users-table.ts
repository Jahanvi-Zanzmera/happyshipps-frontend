import {
    ColumnFiltersState,
    OnChangeFn,
    PaginationState,
    SortingState,
    VisibilityState,
} from "@tanstack/react-table";
import { useState } from "react";
import { useAdminUsers } from "./use-admin-users";

export const useAdminUsersTable = () => {
    const [rowSelection, setRowSelection] = useState({});

    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const [sorting, setSorting] = useState<SortingState>([]);

    // Get the search value from column filters
    const searchValue = columnFilters?.find(filter => filter.id === 'email')?.value as string || '';

    const {
        users,
        isLoading,
        refetch,
        pagination: paginationInfo,
    } = useAdminUsers({
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        search: searchValue // Pass the search value to the API
    });

    const onPaginationChange: OnChangeFn<PaginationState> = (getPayload) => {
        const payload = (getPayload as CallableFunction)(pagination);

        setPagination(payload);
        refetch();

        return payload;
    };

    const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (
        getPayload
    ) => {
        const payload = (getPayload as CallableFunction)(columnFilters);

        setColumnFilters(payload);
        refetch();

        return payload;
    };

    const onColumnVisibilityChange: OnChangeFn<VisibilityState> = (
        getPayload
    ) => {
        const payload = (getPayload as CallableFunction)(columnVisibility);

        setColumnVisibility(payload);
        refetch();

        return payload;
    };

    return {
        sorting,
        columnVisibility,
        rowSelection,
        columnFilters,
        pagination,
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        setSorting: setSorting,
        data: users,
        isLoading,
        paginationInfo,
        refetch
    };
};

/* eslint-disable @typescript-eslint/no-unused-vars */
import { AdminWeightDescripancyQueryFilters } from "@/api/admin/types";
import { formatDate } from "@/lib/date-helper";
import {
    ColumnFiltersState,
    OnChangeFn,
    PaginationState,
    SortingState,
} from "@tanstack/react-table";
import { useState } from "react";
import { useAdminWeightDescrepancyOrders } from "./use-admin-weight-discrepancy";

export const useAdminWeightDescripancyTable = (params?: AdminWeightDescripancyQueryFilters) => {

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
        {
            id: "shipment-status",
            value: params?.orderType,
        },
    ]);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const [sorting, setSorting] = useState<SortingState>([]);

    const dateFilter = columnFilters.find((filter) => filter.id === "Descripancy Date")?.value as { from: Date; to: Date } | undefined;

    const startDate = dateFilter?.from ? formatDate(dateFilter.from) : undefined;
    const endDate = dateFilter?.to ? formatDate(dateFilter.to) : undefined;

    const searchParams: AdminWeightDescripancyQueryFilters = {
        startDate,
        endDate,
        searchText: columnFilters.find((filter) => filter.id === "orderId")?.value as string,
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
    };


    const {
        data,
        isLoading,
        refetch,
        pagination: paginationInfo,
    } = useAdminWeightDescrepancyOrders(searchParams);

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

        const updatedDateFilter = payload.find((filter: { id: string; value: unknown }) => filter.id === "Descripancy Date")?.value as { from: Date; to: Date } | undefined;
        // console.log("Date filter changed:", {
        //     from: updatedDateFilter?.from ? formatDate(updatedDateFilter.from) : undefined,
        //     to: updatedDateFilter?.to ? formatDate(updatedDateFilter.to) : undefined
        // });

        refetch();
        return payload;
    };

    return {
        data,
        onColumnFiltersChange,
        onPaginationChange,
        columnFilters,
        sorting,
        setSorting,
        pagination,
        paginationInfo,
        isLoading,
        refetch
    };
};

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { DateRangeFilter } from "./filters/date-range-filter";
import { DataTableFacetedFilter } from "./filters/table-faceted-filter";
import { TextFilter } from "./filters/text-filter";
import { DataTable } from "./table";
import { Button } from "@/components/ui/button";
import { exportToCSV } from "@/helper";
import NProgress from "nprogress";
import { Modal } from "@/components/modal";
import { useState, useRef, useEffect } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMarkManualOrderMutation, useUpdateStatusMutation } from "@/modules/admin/orders/hooks/use-order-mutations";
import { downloadAndMergePDFs } from "@/modules/admin/orders/components/generated-orders/table-actions";
import { useToast } from "@/hooks/ui/use-toast";
import { importToCSV } from '@/helper/importCSV';
import { adminApi } from '@/api/admin';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Settings2, Filter, Rocket, Upload, CheckCircle2, Loader2 } from "lucide-react";
import Papa from "papaparse";

interface OrderTableProps<TData, TValue> extends Partial<TableOptions<TData>> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    isLoading?: boolean;
    filters?: {
        id: boolean;
        channel: boolean;
        date: boolean;
        text: boolean;
        exportCSV?: boolean;
        manifestOrder?: boolean;
        bulkLabelDownload?: boolean;
        userBulkLabelDownload?: boolean;
        bulkOrderImport?: boolean;
        markManual?: boolean;
        isOutBound?: boolean;
        inTransit?: boolean,
        isDelievered?: boolean,
        isUnDelievered?: boolean,
        isGenerated?: boolean;
        isCancelled?: boolean;
        isDelete?: boolean;


        orderType?: string | null;
    };
    showColumnFilters?: boolean;
    csvFilename?: string; // New prop for CSV filename
    dateFilterColumn?: string,
    idFilterColumn?: string,
    selectedIds?: any[],
    children?: any,
    setSelectedIds?: React.Dispatch<React.SetStateAction<any[]>>;
    refetch?: () => void;
    userBulkLabelDownload?: (orders: TData[]) => Promise<void>;
}

export function OrderTable<TData, TValue>({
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
    filters = {
        id: true,
        channel: false,
        date: true,
        text: true,
        exportCSV: false,
        manifestOrder: false,
        bulkLabelDownload: false,
        userBulkLabelDownload: false,
        bulkOrderImport: false,
        markManual: false,
        isOutBound: false,
        inTransit: false,
        isDelievered: false,
        isUnDelievered: false,
        isCancelled: false,
        isDelete: false,
        isGenerated: false,
        orderType: null
    },
    showColumnFilters = true,
    csvFilename,
    dateFilterColumn = 'order-date',
    idFilterColumn = 'order-id',
    selectedIds,
    setSelectedIds,
    children,
    refetch,
    userBulkLabelDownload
}: OrderTableProps<TData, TValue>) {
    const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
    const [isexportLoading, setIsExportLoading] = useState<boolean>(false);
    const [selectedService, setSelectedService] = useState<string>("");
    const [modalType, setModalType] = useState<'EXPORT' | 'IMPORT'>('EXPORT');
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState<boolean>(false);
    const { toast } = useToast();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [carriers, setCarriers] = useState<Array<{ label: string; value: string; count?: number }>>([]);
    const [carrierOptions, setCarrierOptions] = useState<Array<{ label: string; value: string }>>([]);
    const [selectedFilter, setSelectedFilter] = useState<'text' | 'date' | 'channel'>('text');
    const [isAdmin, setIsAdmin] = useState(false);
    const [originalData, setOriginalData] = useState<TData[]>([]);
    const [completeFilteredData, setCompleteFilteredData] = useState<TData[]>([]);

    // Store the original data when it changes
    useEffect(() => {
        if (data) {
            setOriginalData(data);
        }
    }, [data]);

    const manualOrderMutation = useMarkManualOrderMutation(() => {
        setSelectedIds && setSelectedIds([]);
        refetch && refetch();
    });

    const updateStatusMutation = useUpdateStatusMutation(() => {
        setSelectedIds && setSelectedIds([]);
        refetch && refetch();
    });

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const currentUserStr = localStorage.getItem('currentUser');
                const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;

                if (currentUser?.role === 'ADMIN') {
                    // Get the current orderType from filters
                    const currentOrderType = filters?.orderType || null;
                    // console.log('Fetching rates with orderType:', currentOrderType);

                    // Define parameters for the API call
                    const params: any = {
                        page: 1,
                        limit: 1000, // Request a large number to get more complete data
                    };

                    // Only add orderType if it's available
                    if (currentOrderType) {
                        params.orderType = currentOrderType;
                    }

                    const response = await adminApi.getRates();
                    const ratesData = response;

                    // Get unique carriers from rates (without counts)
                    const uniqueCarriers: any = Array.from(
                        new Set(ratesData.map((rate: any) => rate.carrier))
                    ).map((carrier: any) => ({
                        label: carrier,
                        value: carrier.toUpperCase()
                    }));

                    setCarrierOptions(uniqueCarriers);
                    // console.log('Carrier options updated with orderType filter:', currentOrderType);
                }
            } catch (error) {
                console.error('Error fetching rates:', error);
            }
        };

        try {
            fetchRates();
        } catch (error) {
            console.error('Error in fetchRates effect:', error);
        }
    }, [filters?.orderType]); // Add filters.orderType to dependencies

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
        manualPagination: true,
        pageCount,
        onPaginationChange,
        rowCount,
    });

    // Get the complete filtered dataset (not just current page) when filters change
    useEffect(() => {
        if (manualFiltering) {
            // For manual filtering mode, just use what's in data
            setCompleteFilteredData(data);
        } else if (table) {
            // For client-side filtering, get all filtered rows from the table
            const allFilteredRows = table.getFilteredRowModel().rows;
            const allFilteredData = allFilteredRows.map(row => row.original);
            setCompleteFilteredData(allFilteredData);
        }
    }, [data, table, manualFiltering, state?.columnFilters]);

    // Calculate carrier counts from the original dataset
    useEffect(() => {
        if (carrierOptions.length > 0 && data) {
            // Use the full data set instead of just page data
            // We fetch all data points, not just what's visible on the current page

            // For debugging - log sizes to verify we're using the full dataset
            // console.log('Calculating counts from all available data:', data.length, 'items');

            // Calculate counts from the complete dataset
            const totalCounts: Record<string, number> = {};

            // Process all data items to extract carriers
            data.forEach((item: any) => {
                // Check multiple possible paths for carrier/service name
                let serviceName = null;

                // Try different paths to find the service name
                if (item.orderDetails?.serviceName) {
                    serviceName = item.orderDetails.serviceName.toUpperCase();
                } else if (item.orderDetails?.shippingRate?.selectedRate?.rate?.provider) {
                    serviceName = item.orderDetails.shippingRate.selectedRate.rate.provider.toUpperCase();
                } else if (item.orderDetails?.carrier) {
                    serviceName = item.orderDetails.carrier.toUpperCase();
                } else if (item.orderDetails?.service) {
                    serviceName = item.orderDetails.service.toUpperCase();
                }

                if (serviceName) {
                    totalCounts[serviceName] = (totalCounts[serviceName] || 0) + 1;
                }
            });

            // console.log('Total carrier counts from all data:', totalCounts);

            // Map the counts to the carrier options
            const carriersWithCounts = carrierOptions.map(carrier => {
                return {
                    ...carrier,
                    // Always show total counts from all data
                    count: totalCounts[carrier.value] || 0
                };
            });

            // console.log('Final carriers with counts:', carriersWithCounts);
            setCarriers(carriersWithCounts);
        }
    }, [carrierOptions, data]);

    const markManual = async () => {
        if (selectedIds && selectedIds.length > 0) {
            await manualOrderMutation.mutateAsync({ orderIds: selectedIds });
        }
    }

    const handleUpdateStatus = async (status: string) => {
        if (selectedIds && selectedIds.length > 0) {
            await updateStatusMutation.mutateAsync({ orderIds: selectedIds, status });
        }
    }

    const handleExport = () => {
        if (csvFilename) {
            NProgress.start()
            if (data) {
                exportToCSV(data, csvFilename);
            }
            NProgress.done();
        } else {
            setModalType('EXPORT');
            setIsExportModalOpen(true);
        }
    };

    const handleBulkImportOrders = () => {
        setModalType('IMPORT');
        setIsExportModalOpen(true);
    };

    const handleExportCSV = (service: string) => {
        setSelectedService(service)
        setIsExportLoading(true);
        const filteredData = selectedIds
            ? data.filter(
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (row: any) => row.id && selectedIds.includes(row.id))
            : data;

        if (service === 'SHIPPO') {
            // Modify the data to match the Shippo format
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const shippoExportData = filteredData.map((item: any) => ({
                'Order Number': item.id,
                'Order Date': item.orderDetails.orderDate,
                'Recipient Name': item.receiverDetails.name, // add admin's address details name here 
                'Company': '',
                'Email': item.receiverDetails.email,
                'Phone': item.receiverDetails.phone,
                'Street Line 1': item.receiverDetails.street1,
                'Street Line 2': item.receiverDetails.street2,
                'City': item.receiverDetails.city,
                'State': item.receiverDetails.state,
                'Postal Code': item.receiverDetails.zip,
                'Country': item.receiverDetails.country,
                'SKU': item.orderDetails.shipments.SKU,
                'Quantity': item.orderDetails.shipments.quantity,
                'Item Weight': item.orderDetails.shipments.weight,
                'Item Weight Unit': 'oz',
                'Item Price': item.orderDetails.shipments.price,
                'Item Currency': "USD",
                'Order Weight': item.orderDetails.packageDimension.weight,
                'Order Weight Unit': 'oz',
                'Order Amount': item.orderDetails.price,
                'Order Currency': "USD",
                'orderId': item.orderDetails.orderId,
                'userId': item.senderDetails.id,
                'trackingNumber': '',
            }));

            exportToCSV(shippoExportData, 'shippo_export');
        }
        else if (service === 'EASYPOST') {
            //     // Modify the data to match the EasyPost format
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const easyPostExportData = filteredData.map((item: any) => ({
                'to_address.name': item.receiverDetails.name,
                'to_address.company': '',
                'to_address.phone': item.receiverDetails.phone,
                'to_address.email': item.receiverDetails.email,
                'to_address.street1': item.receiverDetails.street1,
                'to_address.street2': item.receiverDetails.street2,
                'to_address.city': item.receiverDetails.city,
                'to_address.state': item.receiverDetails.state,
                'to_address.zip': item.receiverDetails.zip,
                'to_address.country': item.receiverDetails.country,
                'from_address.name': item.adminPickupAddress.address.name, // add admin's pickup adddress here 
                'from_address.company': '',
                'from_address.phone': item.adminPickupAddress.phoneNumber,
                'from_address.email': item.adminPickupAddress.email,
                'from_address.street1': item.adminPickupAddress.address.street1,
                'from_address.street2': item.adminPickupAddress.address.street2,
                'from_address.city': item.adminPickupAddress.address.city,
                'from_address.state': item.adminPickupAddress.address.state,
                'from_address.zip': item.adminPickupAddress.address.zip,
                'from_address.country': item.adminPickupAddress.address.country,
                'parcel.length': item.orderDetails.packageDimension.length,
                'parcel.width': item.orderDetails.packageDimension.width,
                'parcel.height': item.orderDetails.packageDimension.height,
                'parcel.weight': item.orderDetails.packageDimension.weight,
                'parcel.predefined_package': '',
                'carrier': item.orderDetails.shippingRate.selectedRate.rate?.provider,
                'service': item.orderDetails.shippingRate.selectedRate.rate?.service,
                'orderId': item.orderDetails.orderId,
                'userId': item.senderDetails.id,
                'trackingNumber': '',
            }));

            exportToCSV(easyPostExportData, 'easypost_export');
        } else {
            console.error('Unsupported service:', service);
        }
        setSelectedIds && setSelectedIds([])
        setIsExportLoading(false)
        setIsExportModalOpen(false)
    }

    const handleBulkDownload = async (orders: any[]) => {
        try {
            NProgress.start();

            const labelUrls = orders
                .filter(order => order.orderDetails.orderType !== "MANUAL")
                .map(order => order.orderDetails.orderData?.shipments[0]?.postageLabel?.labelUrl)
                .filter(Boolean) as string[];

            if (labelUrls.length === 0) {
                toast({
                    title: "No Labels Available",
                    description: "No valid labels found for download (manual orders are excluded).",
                    variant: "destructive",
                });
                return;
            }

            const result = await downloadAndMergePDFs(labelUrls);

            if (result.success) {
                toast({
                    title: "Success",
                    description: `Successfully downloaded ${labelUrls.length} labels`,
                    variant: "primary",
                });
            } else {
                toast({
                    title: "Error",
                    description: result.error || "Failed to download labels. Please try again.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error downloading bulk labels:', error);
            toast({
                title: "Error",
                description: "Failed to download labels. Please try again.",
                variant: "destructive",
            });
        } finally {
            NProgress.done();
        }
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (selectedService === 'OTHER') {
                // Special handling for OTHER service type
                setIsExportLoading(true);
                NProgress.start();

                Papa.parse(file, {
                    header: true,
                    complete: async (results: any) => {
                        try {
                            const orders = results.data.filter((row: any) => row.userId);

                            if (orders.length === 0) {
                                toast({
                                    title: "Error",
                                    description: "No valid orders found in the CSV file.",
                                    variant: "destructive",
                                });
                                setIsExportLoading(false);
                                NProgress.done();
                                setIsExportModalOpen(false);
                                return;
                            }

                            // Transform CSV data to match API payload format
                            const transformedOrders = orders.map((row: any) => ({
                                toAddress: {
                                    name: row['to_address.name'] || '',
                                    // company: row['to_address.company'] || '',
                                    // street1: row['to_address.street1'] || '',
                                    // street2: row['to_address.street2'] || '',
                                    // city: row['to_address.city'] || '',
                                    // state: row['to_address.state'] || '',
                                    // zip: row['to_address.zip'] || '',
                                    // country: row['to_address.country'] || '',
                                    // phone: row['to_address.phone'] || '',
                                    // email: row['to_address.email'] || ''
                                },
                                // fromAddress: {
                                //     name: row['from_address.name'] || '',
                                //     company: row['from_address.company'] || '',
                                //     street1: row['from_address.street1'] || '',
                                //     street2: row['from_address.street2'] || '',
                                //     city: row['from_address.city'] || '',
                                //     state: row['from_address.state'] || '',
                                //     zip: row['from_address.zip'] || '',
                                //     country: row['from_address.country'] || '',
                                //     phone: row['from_address.phone'] || '',
                                //     email: row['from_address.email'] || ''
                                // },
                                // parcel: {
                                //     length: parseFloat(row['parcel.length'] || '0'),
                                //     width: parseFloat(row['parcel.width'] || '0'),
                                //     height: parseFloat(row['parcel.height'] || '0'),
                                //     weight: parseFloat(row['parcel.weight'] || '0')
                                // },
                                carrier: row['carrier'] || '',
                                service: row['service'] || '',
                                trackingNumber: row['trackingNumber'] || '',
                                rate: row['rate'] || '',
                                orderDate: row['orderDate'],
                                shippingDate: row['shippingDate'],
                                partyName: row['Party Name'] || row['PartyName'],
                                metadata: {
                                    orderId: row['orderId'] || '',
                                    userId: row['userId'] || ''
                                },
                                status: row['status'] || '',
                            }));

                            const response = await adminApi.importOrders(transformedOrders);

                            if (response) {
                                toast({
                                    title: "Success",
                                    description: `Successfully imported ${orders.length} orders.`,
                                    variant: "primary",
                                });
                                refetch && refetch();
                            } else {
                                toast({
                                    title: "Error",
                                    description: "Failed to import orders.",
                                    variant: "destructive",
                                });
                            }
                        } catch (error) {
                            console.error('Error importing orders:', error);
                            toast({
                                title: "Error",
                                description: "An error occurred while importing orders.",
                                variant: "destructive",
                            });
                        } finally {
                            setIsExportLoading(false);
                            NProgress.done();
                            setIsExportModalOpen(false);
                        }
                    },
                    error: (error) => {
                        console.error('Error parsing CSV:', error);
                        toast({
                            title: "Error",
                            description: "Failed to parse CSV file.",
                            variant: "destructive",
                        });
                        setIsExportLoading(false);
                        NProgress.done();
                        setIsExportModalOpen(false);
                    }
                });
            } else {
                // Existing import logic for Shippo and EasyPost
                importToCSV({
                    file,
                    toast,
                    service: selectedService
                });
                setSelectedFile(null);
                setIsExportModalOpen(false);
            }
            setSelectedFile(null);
            // Don't close modal here for OTHER service since we need to show loading state
            // Only close for other services
            if (selectedService !== 'OTHER') {
                setIsExportModalOpen(false);
            }
        }
    };

    const handleServiceSelection = (service: string) => {
        setSelectedService(service);
        if (service === 'OTHER' && isexportLoading) {
            // Don't trigger file input if we're already loading
            return;
        }
        triggerFileInput();
    };

    const triggerFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex sm:items-center flex-col sm:flex-row">
                {children}
                <div className="basis-1 md:basis-1/3 p-[1px]">
                    {isAdmin ? (
                        <div className="flex gap-2">
                            {(filters.text || filters.date || filters.channel) && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm">
                                            <Filter className="h-4 w-4 mr-2" />
                                            {selectedFilter === 'text' && 'Search Filter'}
                                            {selectedFilter === 'date' && 'Date Filter'}
                                            {selectedFilter === 'channel' && 'Channel Filter'}
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        {filters.text && (
                                            <DropdownMenuCheckboxItem
                                                checked={selectedFilter === 'text'}
                                                onCheckedChange={() => setSelectedFilter('text')}
                                            >
                                                Search Filter
                                            </DropdownMenuCheckboxItem>
                                        )}
                                        {filters.date && (
                                            <DropdownMenuCheckboxItem
                                                checked={selectedFilter === 'date'}
                                                onCheckedChange={() => setSelectedFilter('date')}
                                            >
                                                Date Filter
                                            </DropdownMenuCheckboxItem>
                                        )}
                                        {filters.channel && (
                                            <DropdownMenuCheckboxItem
                                                checked={selectedFilter === 'channel'}
                                                onCheckedChange={() => setSelectedFilter('channel')}
                                            >
                                                Channel Filter
                                            </DropdownMenuCheckboxItem>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}

                            {selectedFilter === 'text' && filters.text && (
                                <TextFilter
                                    column={table.getColumn(idFilterColumn)}
                                    title="Search"
                                    placeholder="Filter tasks..."
                                />
                            )}
                            {selectedFilter === 'date' && filters.date && (
                                <DateRangeFilter
                                    column={table.getColumn(dateFilterColumn)}
                                    title="Order Date"
                                />
                            )}
                            {selectedFilter === 'channel' && filters.channel && (
                                <DataTableFacetedFilter
                                    column={table.getColumn("Carrier")}
                                    title="Channel"
                                    options={carriers}
                                    isMulti={false}
                                    className="flex-1 sm:flex-0"
                                />
                            )}
                        </div>
                    ) : (
                        <>
                            {filters.text && (
                                <TextFilter
                                    column={table.getColumn(idFilterColumn)}
                                    title="Search"
                                    placeholder="Filter tasks..."
                                />
                            )}
                        </>
                    )}
                </div>
                <div className="sm:ml-auto flex flex-wrap sm:flex-nowrap flex-row items-center gap-2">
                    {showColumnFilters && (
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
                                    .map(column => {
                                        return (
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
                                        )
                                    })}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                    {filters?.markManual && (
                        <Button size='sm'
                            disabled={selectedIds && selectedIds?.length <= 0}
                            className="" onClick={() => {
                                markManual();
                            }}>
                            Mark Manual
                        </Button>
                    )}
                    {filters?.isGenerated && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleUpdateStatus("ORDER_GENERATED");
                            }}>
                            Generated
                        </Button>
                    )}
                    {filters?.isOutBound && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleUpdateStatus("ORDER_OUT_BOUND");
                            }}>
                            OutBound
                        </Button>
                    )}
                    {filters?.isDelievered && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleUpdateStatus("DELIVERED");
                            }}>
                            Deliver
                        </Button>
                    )}
                    {filters?.isUnDelievered && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleUpdateStatus("NOT_DELIVERED");
                            }}>
                            Un Deliver
                        </Button>
                    )}
                    {filters?.exportCSV && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleExport();
                            }}>
                            Export CSV
                        </Button>
                    )}
                    {filters?.manifestOrder && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleUpdateStatus("MANIFEST");
                            }}>
                            Manifest Order
                        </Button>
                    )}
                    {filters?.inTransit && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleUpdateStatus("IN_TRANSIT");
                            }}>
                            In Transit
                        </Button>
                    )}
                    {filters?.isCancelled && (
                        <Button size='sm' className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                handleUpdateStatus("CANCELLED");
                            }}>
                            Cancel Order

                        </Button>
                    )}

                    {filters?.bulkLabelDownload && (
                        <Button
                            size='sm'
                            className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                if (selectedIds && selectedIds.length > 0) {
                                    const selectedOrders = data.filter((order: any) =>
                                        selectedIds.includes(order.orderDetails.userOrderId) // Directly compare the orderId with selectedIds
                                    );
                                    handleBulkDownload(selectedOrders);
                                    setSelectedIds && setSelectedIds([]);
                                }
                            }}
                        >
                            Bulk Label
                        </Button>
                    )}
                    {filters?.userBulkLabelDownload && (
                        <Button
                            size='sm'
                            className=""
                            disabled={selectedIds && selectedIds?.length <= 0}
                            onClick={() => {
                                if (userBulkLabelDownload && data) {
                                    userBulkLabelDownload(data);
                                }
                            }}
                        >
                            Bulk Label
                        </Button>
                    )}

                    {filters?.bulkOrderImport && (
                        <Button
                            size='sm'
                            className=""
                            onClick={() => {
                                handleBulkImportOrders();
                            }}
                        >
                            Import Orders
                        </Button>
                    )}
                    
                    {filters?.isDelete && (
                        <>
                            <Button size='sm' variant="destructive"
                                disabled={selectedIds && selectedIds?.length <= 0}
                                onClick={() => {
                                    setConfirmDeleteOpen(true);
                                }}>
                                Delete Order(s)

                            </Button>
                            <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>This action is irreversible</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Deleting the selected order(s) will permanently remove them. You won&apos;t be able to undo this action.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel onClick={() => setConfirmDeleteOpen(false)}>
                                            Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                            onClick={() => {
                                                handleUpdateStatus("DELETE");
                                                setConfirmDeleteOpen(false);
                                            }}
                                        >
                                            Proceed
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </>
                    )}
                </div>
            </div>
            {isLoading ? (
                <Loader className="h-96" />
            ) : (
                <DataTable
                    table={table}
                    columns={columns}
                    enablePagination={manualPagination}
                    className="relative"
                />
            )}

            <Modal
                title={modalType === 'EXPORT'
                    ? "Please Select Service for Export Data"
                    : isexportLoading ? "Processing Import..." : "Please Select Service for Import Data"}
                content={<></>}
                modalContent={
                    <div className="space-y-4">
                        <div className="flex flex-col items-center gap-4">
                            {/* Show loading indicator when importing */}
                            {isexportLoading && (
                                <div className="w-full text-center mb-4 py-6">
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="relative">
                                            <Rocket className="h-16 w-16 text-primary animate-bounce" />
                                        </div>
                                        <div className="mt-8 flex items-center gap-2">
                                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                                            <p className="text-lg font-medium">Processing orders...</p>
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-2">Your shipments are being prepared for takeoff!</p>
                                    </div>
                                </div>
                            )}

                            {/* Hidden file input for import */}
                            {modalType === 'IMPORT' && (
                                <input
                                    type="file"
                                    accept=".csv"
                                    onChange={handleFileUpload}
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                />
                            )}
                            <div className="flex gap-4">
                                {modalType === 'EXPORT' ? (
                                    // Export buttons
                                    <>
                                        <Button
                                            onClick={() => handleExportCSV('SHIPPO')}
                                            disabled={isexportLoading}
                                        >
                                            {selectedService === "SHIPPO" && isexportLoading ? "Processing..." : "Shippo"}
                                        </Button>
                                        <Button
                                            onClick={() => handleExportCSV('EASYPOST')}
                                            disabled={isexportLoading}
                                        >
                                            {selectedService === "EASYPOST" && isexportLoading ? "Processing..." : "EasyPost"}
                                        </Button>
                                    </>
                                ) : (
                                    // Import buttons - hide when loading
                                    !isexportLoading && (
                                        <>
                                            <Button
                                                onClick={() => handleServiceSelection('SHIPPO')}
                                                disabled={isexportLoading}
                                                className="flex items-center gap-2"
                                            >
                                                <Upload className="h-4 w-4" />
                                                Shippo
                                            </Button>
                                            <Button
                                                onClick={() => handleServiceSelection('EASYPOST')}
                                                disabled={isexportLoading}
                                                className="flex items-center gap-2"
                                            >
                                                <Upload className="h-4 w-4" />
                                                EasyPost
                                            </Button>
                                            <Button
                                                onClick={() => handleServiceSelection('OTHER')}
                                                disabled={isexportLoading}
                                                className="flex items-center gap-2"
                                            >
                                                <Upload className="h-4 w-4" />
                                                Other Services
                                            </Button>
                                        </>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                }
                open={isExportModalOpen}
                setOpen={() => {
                    // Don't allow closing the modal when loading
                    if (!isexportLoading) {
                        setIsExportModalOpen(!isExportModalOpen);
                        setSelectedFile(null);
                        setSelectedService("");
                    }
                }}
            />
        </div>
    );
}

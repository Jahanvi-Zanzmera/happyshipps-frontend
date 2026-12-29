"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/api/admin";
import { useToast } from "@/hooks/ui/use-toast";
import NProgress from "nprogress";
import { ApiResponse } from "@/api/common/types";
import { useMutation } from "@tanstack/react-query";
import { CreateRate, deleteRatePayload, RateDetail, RateResponse, UpdateRatePayload } from "@/api/admin/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Edit } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import AdminCreateRate from "./CreateRateForm";
import EditRateForm from "./EditRateForm";

interface ModalState {
    isModalOpen: boolean;
    modalType: 'edit' | 'delete' | 'create' | string;
}

export type RateData = {
    rateId?: string;
    service: string;
    carrier: string;
    rate?: number;
    currency?: string;
    signatureRate?: number;
    estimatedDays?: string;
    status?: boolean;
    country?: string[];
    category?: string[];
    rateDetails?: RateDetail[];
};

const Rate: React.FC = () => {
    const { toast } = useToast();
    const [rates, setRates] = useState<RateResponse[]>([]);
    const [loading, setLoading] = useState(false)
    const [modalState, setIsModalState] = useState<ModalState>({
        isModalOpen: false,
        modalType: "",
    })
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [formState, setFormState] = useState<RateData>({
        service: "",
        carrier: "",
        rateDetails: [],
        rate: 0,
        currency: "INR",
        signatureRate: 0,
        estimatedDays: "",
        status: true,
        country: [],
        category: [],
    });

    const useApiMutation = <ResponseType, PayloadType>(
        apiFunction: (payload: PayloadType) => Promise<ResponseType>,
        successMessage: string,
        errorMessage: string,
    ) => {
        return useMutation<ResponseType, Error, PayloadType>({
            mutationFn: async (payload) => {
                return await apiFunction(payload);
            },
            onError: (error) => {
                // Check if error response includes message
                const apiMessage = error?.message || errorMessage;
                toast({
                    title: "Something Went Wrong!",
                    description: apiMessage,
                    variant: "destructive",
                });
                resetState(); // Ensure resetState is available in your context
            },
            onSuccess: () => {
                toast({
                    title: "Success",
                    description: successMessage,
                    variant: "primary",
                });
                resetState(); // make sure resetState is available in your context
                getRate();
            },
        });
    };

    const handleCheckboxChange = (id: string | undefined, isChecked: boolean) => {
        if (!id) return; // Exit if either is undefined

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                return [...prevSelected, id];
            } else {
                return prevSelected.filter((selectedId) => selectedId !== id);
            }
        });
    };

    const handleSelectAllChange = (isChecked: boolean) => {
        if (isChecked) {
            // Select all order IDs with userOrderIds
            const allIds = rates.map((item) => item.id).filter((id) => id); // Ensure no undefined values
            setSelectedIds(allIds);
        } else {
            // Deselect all
            setSelectedIds([]);
        }
    };

    const resetState = () => {
        setIsModalState({
            ...modalState,
            isModalOpen: false,
            modalType: ""
        })
        setFormState({
            service: "",
            carrier: "",
            rateDetails: [],
            rate: 0,
            currency: "INR",
            signatureRate: 0,
            estimatedDays: "",
            status: true,
            country: [],
            category: [],
        })
    }

    const ManualOrdermutation = useMutation<
        ApiResponse<RateResponse[]>, // Type for the response
        Error                          // Type for error
    >({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: () => adminApi.getRates(),
        onMutate: () => NProgress.start(),
        onSettled: () => NProgress.done(),
        onError: (error) => {
            const errorMessage =
                error.message || "An error occurred. Please try again.";
            toast({
                title: "Oops!",
                description: errorMessage,
                variant: "destructive",
            });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSuccess: async (response: any) => {
            // Handle the response here
            setRates(response || []);
        },
    })

    async function getRate() {
        await ManualOrdermutation.mutateAsync();

    }
    useEffect(() => {
        getRate()
    }, []);

    const handleModalOpen = (modalType: string, data?: RateResponse) => {
        setIsModalState({
            ...modalState,
            isModalOpen: true,
            modalType,
        });

        if (modalType === 'create') {
            // Reset form state for create
            setFormState({
                service: "",
                carrier: "",
                rateDetails: [],
                rate: 0,
                currency: "INR",
                signatureRate: 0,
                estimatedDays: "",
                status: true,
                country: [],
                category: [],
            });
        } else if (data) {
            // Set form state for edit
            setFormState({
                ...data,
            });
        }
    };

    const handleCancel = () => {
        setIsModalState({
            ...modalState,
            isModalOpen: false,
            modalType: "",
        });
        resetState();
    };

    const handleConfirm = async (rateData?: CreateRate | UpdateRatePayload, image?: File | null) => {
        setLoading(true);
        try {
            if (modalState.modalType === "create") {
                if (rateData) {
                    const formData = new FormData();
                    formData.append('data', JSON.stringify([rateData]));
                    if (image) {
                        formData.append('image', image);
                    }
                    await createRateMutation.mutateAsync(formData);
                }
            } else if (modalState.modalType === "delete") {
                const data: deleteRatePayload = {
                    ids: selectedIds,
                };
                await deleteRateMutation.mutateAsync(data);
            }
            else if (modalState.modalType === "edit") {
                if (rateData) {
                    const formData = new FormData();
                    formData.append('data', JSON.stringify(rateData));
                    if (image) {
                        formData.append('image', image);
                    }
                    await updateRateMutation.mutateAsync(formData);
                }
            }
            handleCancel();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const deleteRateMutation = useApiMutation<
        ApiResponse<RateResponse>,
        deleteRatePayload
    >(adminApi.deleteRate,
        'Rate Deleted SuccessFully',
        "Error in Deleting Rate!"
    );

    const createRateMutation = useApiMutation<
        ApiResponse<RateResponse>,
        FormData
    >(
        adminApi.createRate,
        'Rate Created Successfully',
        'Error in Creating Rate!'
    );
    const updateRateMutation = useApiMutation<
        ApiResponse<RateResponse>,
        FormData
    >(adminApi.updateRate,
        'Rate Updated SuccessFully',
        'Error in Updating Rate!'
    );


    const columns: ColumnDef<RateResponse>[] = [
        {
            id: "index", // Unique identifier for the column
            header: "S.No", // Column header
            cell: ({ row }) => {
                // Display 1-based index
                return row.index + 1;
            },
            enableResizing: false, // Prevent resizing
            size: Math.max(String(rates.length).length * 10, 50), // Dynamically calculate width
        },
        {
            id: "estimate-id", // kebab-case for ID
            accessorKey: "id",
            header: () => (
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={selectedIds.length === rates.length && rates.length > 0}
                        onChange={(e) => handleSelectAllChange(e.target.checked)}
                        className="mr-2"
                    />
                </div>
            ),
            cell: ({ row }) => {
                const isChecked = selectedIds.some(
                    idObj => idObj === row.original.id
                );

                return (
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) =>
                                handleCheckboxChange(
                                    row.original.id,
                                    e.target.checked
                                )
                            }
                            className="mr-2"
                        />
                    </div>
                );
            },
            enableResizing: true,
            size: 20,
        },

        {
            id: "carrier", // kebab-case for Carrier
            accessorKey: "carrier",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Carrier
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 150,
        },
        {
            id: "service", // kebab-case for Service
            accessorKey: "service",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Service
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 150,
        },
        {
            id: "rate",
            accessorKey: "rate",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Rate
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const rates = row.original.rateDetails?.map(detail => detail.rate) || [];
                if (!rates.length) return "-";
                const min = Math.min(...rates);
                const max = Math.max(...rates);
                return `${min === max ? min : `${min}-${max}`} ${row.original.rateDetails?.[0]?.currency || "INR"}`;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "signature-rate",
            accessorKey: "signatureRate",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Signature Rate
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => {
                const rates = row.original.rateDetails?.map(detail => detail.signatureRate) || [];
                if (!rates.length) return "-";
                const min = Math.min(...rates);
                const max = Math.max(...rates);
                return min === max ? min : `${min}-${max}`;
            },
            enableResizing: true,
            size: 100,
        },
        {
            id: "action", // Changed to kebab-case
            header: "Action",
            cell: ({ row }) => {
                return (
                    <>
                        <div className="flex gap-2">
                            <Button size='sm' variant='outline' className={`bg-neutralBlue-10`} onClick={() => handleModalOpen("edit", row.original)}>
                                <Edit color="#7F63F1" />
                            </Button>
                        </div>
                    </>
                );
            },
            enableResizing: true,
            size: 100,
        },
    ];

    return (
        <div className="overflow-x-auto">
            {/* Delete Dialog */}
            {modalState.modalType === "delete" && (
                <Dialog
                    open={modalState.isModalOpen}
                    onOpenChange={(open) => {
                        setIsModalState(prev => ({
                            ...prev,
                            isModalOpen: open,
                            modalType: open ? prev.modalType : ""
                        }))
                    }}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete Service Rate</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to Delete this Rate?
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-end gap-2 mt-4">
                            <Button variant="outline" onClick={handleCancel}>
                                Cancel
                            </Button>
                            <Button onClick={() => handleConfirm()}>
                                {loading ? "Processing" : "Delete"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}

            {/* Create/Edit Dialog */}
            {modalState.modalType !== "delete" && (
                <Dialog
                    open={modalState.isModalOpen}
                    onOpenChange={(open) => {
                        setIsModalState(prev => ({
                            ...prev,
                            isModalOpen: open,
                            modalType: open ? prev.modalType : ""
                        }))
                    }}
                >
                    <DialogContent className="max-w-[95%] xl:max-w-4xl sm:mx-0 rounded-md max-h-[85vh] overflow-y-scroll">
                        <DialogHeader>
                            <DialogTitle>
                                {modalState.modalType === "create" ? "Add Carrier" : ""}
                            </DialogTitle>
                            <DialogDescription>
                                {modalState.modalType === "create"
                                    ? "Add a new carrier rate"
                                    : "Update existing rate details"}
                            </DialogDescription>
                        </DialogHeader>
                        {modalState.modalType === "create" ? (
                            <AdminCreateRate
                                handleCreateRate={handleConfirm}
                                formState={formState}
                                loading={loading}
                            />
                        ) : (
                            <EditRateForm
                                handleEditRate={handleConfirm}
                                formState={formState}
                                loading={loading}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            )}

            <div className="flex justify-end gap-3">
                <Button
                    className="px-3"
                    onClick={() => handleModalOpen('create')}
                    disabled={loading}
                >
                    Add Carrier
                </Button>
                <Button
                    className="px-3"
                    onClick={() => handleModalOpen('delete')}
                    disabled={selectedIds.length == 0}
                    variant="destructive"
                >
                    Delete Carrier
                </Button>
            </div>

            <OrderTable
                columns={columns}
                data={rates || []}
                manualPagination={false}
                filters={{
                    id: false,
                    date: false,
                    channel: false,
                    text:false
                }}
                showColumnFilters={false}
            />
        </div>
    );
};

export default Rate;

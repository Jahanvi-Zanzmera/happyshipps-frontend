/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/api/admin";
import { useToast } from "@/hooks/ui/use-toast";
import NProgress from "nprogress";
import { ApiResponse } from "@/api/common/types";
import { useMutation } from "@tanstack/react-query";
import { CreateCategory, deleteCategoryPayload, CategoryResponse, UpdateCategory, DeleteCategoryResponse } from "@/api/admin/types";
import { OrderTable } from "@/components/composed/table/order-table";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Delete, Edit } from "lucide-react";
import { formatDate } from "@/helper";
import { Modal } from "@/components/modal";
import CreateCategoryForm from "./CreateCategoryForm";

interface ModalState {
    isModalOpen: boolean;
    modalType: 'edit' | 'delete' | 'create' | string;
}

export type CategoryData = {
    categoryId?: string;
    category: string;
    items: string[];
    HSNCode: string;
};

const Category: React.FC = () => {
    const { toast } = useToast();
    const [categories, setCategories] = useState<CategoryResponse[]>([]);
    const [loading, setLoading] = useState(false)
    const [modalState, setIsModalState] = useState<ModalState>({
        isModalOpen: false,
        modalType: "",
    })
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [formState, setFormState] = useState<CategoryData>({
        category: "",
        items: [],
        HSNCode: "",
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
                getCategory();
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
            const allIds = categories.map((item) => item.id).filter((id) => id); // Ensure no undefined values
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
            category: "",
            items: [],
            HSNCode: "",
        })
    }

    const ManualOrdermutation = useMutation<
        ApiResponse<CategoryResponse>, // Type for the response
        Error                          // Type for error
    >({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: () => adminApi.getCategory(),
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
            setCategories(response || []);
        },
    })

    const getCategory = useCallback(async () => {
        await ManualOrdermutation.mutateAsync();
    }, [ManualOrdermutation]);

    useEffect(() => {
        getCategory()
    }, []);

    const handleModalOpen = (modalType: string, data?: CategoryResponse) => {
        setIsModalState({
            ...modalState,
            isModalOpen: true,
            modalType,
        });
        
        if (modalType === 'create') {
            // Reset form state for create
            setFormState({
                category: "",
                items: [],
                HSNCode: "",
            });
        } else if (data) {
            // Set form state for edit
            setFormState(data);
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

    const handleConfirm = async (CategoryData?: CreateCategory) => {
        setLoading(true);
        try {
            if (modalState.modalType === "create") {
                if (CategoryData) {
                    const data: CreateCategory = {
                        category: CategoryData.category,
                        items: CategoryData.items,
                        HSNCode: CategoryData.HSNCode,
                    };
                    await createCategoryMutation.mutateAsync(data);
                }
            } else if (modalState.modalType === "delete") {
                const data: deleteCategoryPayload = {
                    ids: selectedIds,
                };
                await deleteCategoryMutation.mutateAsync(data);
            } else {
                if (CategoryData) {
                    const data: UpdateCategory = {
                        categoryId: CategoryData.id || "-",
                        category: CategoryData.category,
                        items: CategoryData.items,
                        HSNCode: CategoryData.HSNCode,
                    };
                    await updateCategoryMutation.mutateAsync(data);
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            handleCancel();
        }
    };

    const createCategoryMutation = useApiMutation<
        ApiResponse<CategoryResponse>,
        CreateCategory
    >(adminApi.createCategory,
        'Category Created Successfully',
        'Error in Creating Category!'
    );

    const updateCategoryMutation = useApiMutation<
        ApiResponse<CategoryResponse>,
        { categoryId: string } & UpdateCategory
    >((payload) => adminApi.updateCategory(payload.categoryId, payload),
        'Category Updated Successfully',
        'Error in Updating Category!'
    );

    const deleteCategoryMutation = useApiMutation<
        ApiResponse<DeleteCategoryResponse>,
        deleteCategoryPayload
    >(adminApi.deleteCategory,
        'Category Deleted Successfully',
        'Error in Deleting Category!'
    );

    const columns: ColumnDef<CategoryResponse>[] = [
        {
            id: "index",
            header: "S.No",
            cell: ({ row }) => row.index + 1,
            size: Math.max(String(categories.length).length * 10, 50),
        },
        {
            id: "select",
            header: ({ table }) => (
                <input
                    type="checkbox"
                    checked={selectedIds.length === categories.length && categories.length > 0}
                    onChange={(e) => handleSelectAllChange(e.target.checked)}
                    className="mr-2"
                />
            ),
            cell: ({ row }) => (
                <input
                    type="checkbox"
                    checked={selectedIds.includes(row.original.id)}
                    onChange={(e) => handleCheckboxChange(row.original.id, e.target.checked)}
                    className="mr-2"
                />
            ),
            size: 20,
        },
        {
            id: "category",
            accessorKey: "category",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Category
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            size: 150,
        },
        {
            id: "items",
            accessorKey: "items",
            header: "Items",
            cell: ({ row }) => row.original.items.length ? row.original.items.join(", ") : '-',
            size: 150,
        },
        {
            id: "HSNCode",
            accessorKey: "HSNCode",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    HSN Code
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => row.original.HSNCode || '-',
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
            {modalState.isModalOpen && (
                <Modal
                    title={"Delete Category(s)"}
                    content={<></>}
                    modalContent={
                        <div>
                            <p>
                                Are you sure you want to Delete Category(s) ?
                            </p>
                            <div className="flex justify-end gap-2 mt-4">
                                <Button variant="outline" onClick={handleCancel}>
                                    Cancel
                                </Button>

                                <Button onClick={() => handleConfirm()}>
                                    {loading ? "Processing" : "Save"}
                                </Button>
                            </div>
                        </div>
                    }
                    open={modalState.isModalOpen}
                    setOpen={() => {
                        setIsModalState((prev) => ({
                            ...prev,
                            isModalOpen: !prev.isModalOpen,
                        }))
                    }
                    }
                />
            )}

            {modalState.isModalOpen && modalState.modalType != "delete" && (
                <Modal
                    title={modalState.modalType === "create" ? "Create New Category" : "Edit Category"}
                    content={<></>}
                    modalContent={
                        <CreateCategoryForm handleCreateCategory={handleConfirm} formState={formState} loading={loading} />
                    }
                    open={modalState.isModalOpen}
                    setOpen={() => {
                        setIsModalState((prev) => ({
                            ...prev,
                            isModalOpen: !prev.isModalOpen,
                        }))
                    }
                    }
                />
            )}
            <div className="flex justify-end gap-3">
                <Button
                    className="px-3"
                    onClick={() => handleModalOpen('create')}
                    disabled={loading}
                >
                    Create Category
                </Button>
                <Button
                    className="px-3"
                    onClick={() => handleModalOpen('delete')}
                    disabled={selectedIds.length == 0}
                    variant="destructive"
                >
                    Delete
                </Button>
            </div>
            <OrderTable
                columns={columns}
                data={categories || []}
                manualPagination={false}
                filters={{
                    id: false,
                    date: false,
                    channel: false,
                    text:false,
                }}
                showColumnFilters={false}
            />

        </div>
    );
};

export default Category;

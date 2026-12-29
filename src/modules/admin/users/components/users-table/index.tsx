/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { ApproveUser, ApproveUserPayload, CreateUser, CreateUserResponse, DeactivateUser, DeactivateUserResponse, DetailedUser } from "@/api/admin/types";
import { UserTable } from "@/components/composed/table/users-table";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, CheckCircle, Plus, UserCheck, UserRoundX, MailIcon, Pencil } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useAdminUsersTable } from "../../hooks/use-admin-users-table";
import { Modal } from "@/components/modal";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/hooks/ui/use-toast";
import { adminApi } from "@/api/admin";
import { ApiResponse } from "@/api/common/types";
import AdminCreateUser from "./CreateUser/createUser";
import { UpdateUserModal } from "./UpdateUserModal";
import OrderForm from "@/modules/orders/create/order-form";
import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import QuickOrderForm from "@/modules/orders/create/quick-order-form";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogCancel,
} from "@/components/ui/alert-dialog"
import { Card } from "@/components/ui/card"

interface ModalState {
    isModalOpen: boolean;
    modalType: 'approve' | 'deActivate' | 'create' | 'activate' | 'verify' | string;
    selectedRow: DetailedUser | null;
}

//TODO: In progress
const AdminUsersTable: React.FC = () => {
    const {
        data,
        onColumnFiltersChange,
        onColumnVisibilityChange,
        onPaginationChange,
        columnFilters,
        columnVisibility,
        sorting,
        setSorting,
        rowSelection,
        pagination,
        onRowSelectionChange,
        paginationInfo,
        isLoading,
        refetch
    } = useAdminUsersTable();
    const [modalState, setIsModalState] = useState<ModalState>({
        isModalOpen: false,
        modalType: "",
        selectedRow: null,
    })
    const [updateModalState, setUpdateModalState] = useState<{
        isOpen: boolean;
        user: DetailedUser | null;
    }>({
        isOpen: false,
        user: null
    });
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<DetailedUser | null>(null);
    const [isOrderTypeDialogOpen, setIsOrderTypeDialogOpen] = useState(false);
    const [selectedOrderType, setSelectedOrderType] = useState<'quick' | 'full' | null>(null);

    // Load data from localStorage after component mounts (client-side only)
    useEffect(() => {
        const storedUser = localStorage.getItem('selectedUser');
        if (storedUser) {
            setSelectedUser(JSON.parse(storedUser));
        }
    }, []);

    const handleCheckboxChange = (id: string | undefined, isChecked: boolean) => {
        if (!id) return;

        setSelectedIds((prevSelected) => {
            if (isChecked) {
                // Only allow single selection
                const selectedUser = data.find(user => user.id === id);
                setSelectedUser(selectedUser || null);
                // Save entire selected user object to localStorage
                if (selectedUser) {
                    localStorage.setItem('selectedUser', JSON.stringify(selectedUser));
                }
                return [id];
            } else {
                setSelectedUser(null);
                // Remove from localStorage when deselected
                localStorage.removeItem('selectedUser');
                return [];
            }
        });
    };

    const resetState = () => {
        setIsModalState({
            ...modalState,
            isModalOpen: false,
            selectedRow: null,
            modalType: ""
        })
    }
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
                refetch(); // ensure refetch is available in your context
            },
        });
    };

    const approveMutation = useApiMutation<
        ApiResponse<ApproveUser>,
        { id: string, payload: ApproveUserPayload }
    >(async ({ id, payload }) => adminApi.approveUser(id, payload),
        "User approved successfully",
        "An error occurred while approving the user.",
    );

    const deactivateMutation = useApiMutation<
        ApiResponse<DeactivateUserResponse>,
        DeactivateUser
    >(adminApi.deactivateUser,
        `User ${modalState.modalType === 'activate' ? 'Activated' : 'Deactivated'} successfully`,
        "An error occurred while deactivating the user.",
    );

    const createUserMutation = useApiMutation<
        ApiResponse<CreateUserResponse>,
        CreateUser
    >(adminApi.createUser,
        "User created successfully",
        "An error occurred while creating the user.",
    );

    const verifyEmailMutation = useApiMutation<
        ApiResponse<null>,
        string
    >(adminApi.sendEmail,
        "Verification email sent successfully",
        "Failed to send verification email",
    );

    const handleCancel = () => {
        setIsModalState({
            ...modalState,
            isModalOpen: false,
            modalType: "",
            selectedRow: null,
        });
    };

    const handleConfirm = async () => {
        if (modalState.modalType === "verify" && modalState.selectedRow) {
            await verifyEmailMutation.mutateAsync(modalState.selectedRow.email);
        } else if (modalState.modalType === "approve" && modalState.selectedRow) {
            const data: ApproveUserPayload = {
                isApproved: (!modalState.selectedRow.isAdminApproved).toString()
            };
            await approveMutation.mutateAsync({ id: modalState.selectedRow.id, payload: data });
        } else if ((modalState.modalType === "deActivate" || modalState.modalType === "activate") && modalState.selectedRow) {
            const data: DeactivateUser = {
                userId: modalState.selectedRow.id,
                isActive: (!modalState.selectedRow.isActive).toString(),  // Set to false to deactivate
            };
            await deactivateMutation.mutateAsync(data);
        }
        handleCancel();
    };

    const handleCreateUser = async (formData: CreateUser) => {
        await createUserMutation.mutateAsync(formData); // Your create user function
    };

    const handleModalOpen = (modalType: string, data?: DetailedUser) => {
        setIsModalState({
            ...modalState,
            isModalOpen: true,
            modalType,
            selectedRow: data || null,
        });
    };

    const columns: ColumnDef<DetailedUser>[] = [
        {
            id: "index",
            header: () => (
                <div className="flex items-center">
                    {/* <input
                        type="checkbox"
                        checked={selectedIds.length === data.length && data.length > 0}
                        onChange={(e) => handleSelectAllChange(e.target.checked)}
                        className="mr-2"
                    /> */}
                    S.No
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        checked={row.original.id ? selectedIds.includes(row.original.id) : false}
                        onChange={(e) => handleCheckboxChange(row.original.id, e.target.checked)}
                        className="mr-2"
                    />
                    {row.index + 1}
                </div>
            ),
            enableResizing: false,
            size: Math.max(String(data.length).length * 10, 50),
        },
        {
            id: "user-id",
            accessorKey: "id",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    User Id
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "user-name",
            accessorKey: "userName",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    User Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "email",
            accessorKey: "email",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Email
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "phone-number",
            accessorKey: "phoneNumber",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Phone Number
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "role",
            accessorKey: "role",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Role
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "credit",
            accessorKey: "credit",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Credit
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "debit",
            accessorKey: "debit",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Debit
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "balance",
            accessorKey: "balance",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="px-0 hover:bg-transparent"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Balance
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            enableResizing: true,
            size: 100,
        },
        {
            id: "action",
            header: "Action",
            cell: ({ row }) => {
                return (
                    <div className="flex gap-3 items-center">
                        <Button
                            size='sm'
                            variant='outline'
                            className="bg-blue-50"
                            onClick={() => setUpdateModalState({ isOpen: true, user: row.original })}
                        >
                            <Pencil className="h-4 w-4 text-blue-600" />
                        </Button>

                        {!row.original.isVerified && (
                            <Button
                                size='sm'
                                variant='outline'
                                className="bg-green-50"
                                onClick={() => handleModalOpen('verify', row.original)}
                            >
                                <MailIcon className=" text-green-600" />
                            </Button>
                        )}
                        {!row.original.isAdminApproved && (
                            <Button size='sm' variant='outline' className="bg-grayScale-50" onClick={() => handleModalOpen('approve', row.original)}>
                                <CheckCircle color="#2D99FE" />
                            </Button>
                        )}
                        {
                            row.original.isActive ?
                                <Button size='sm' variant='outline' className={`bg-neutralRed-50`} onClick={() => handleModalOpen('deActivate', row.original)}>
                                    <UserCheck color="#7F63F1" />
                                </Button> :
                                <Button size='sm' variant='outline' className={`bg-neutralBlue-10`} onClick={() => handleModalOpen('activate', row.original)}>

                                    <UserRoundX color="#F06899" />
                                </Button>

                        }
                    </div>
                );
            },
            enableResizing: true,
            size: 150,
        },
    ];

    // Add this function to check if Create Order should be enabled
    const isCreateOrderEnabled = () => {
        return selectedUser !== null || localStorage.getItem('selectedUser') !== null;
    };

    const handleOrderClick = () => {
        // Modify the drawer section to check localStorage if no selectedUser
        if (!selectedUser) {
            const storedUser = localStorage.getItem('selectedUser');
            if (storedUser) {
                setSelectedUser(JSON.parse(storedUser));
            }
        }
        setIsOrderTypeDialogOpen(true);
    };

    // Function to handle order type selection
    const handleOrderTypeSelect = (type: 'quick' | 'full') => {
        setSelectedOrderType(type);
        setIsOrderTypeDialogOpen(false);

        // Get current user from state or localStorage
        const currentUser = selectedUser ||
            (localStorage.getItem('selectedUser') ? JSON.parse(localStorage.getItem('selectedUser')!) : null);

        // Check if user has a pickup address
        if (currentUser && !currentUser.pickupAddress) {
            toast({
                title: "Missing Pickup Address",
                description: `${currentUser.userName} does not have a pickup address. Please add a pickup address before creating an order.`,
                variant: "destructive",
            });
            return;
        }

        setIsOrderDrawerOpen(true);
    };

    // Update the Create Order button click handler
    const handleCreateOrderClick = () => {
        if (isCreateOrderEnabled()) {
            setIsOrderTypeDialogOpen(true);
        }
    };

    return (
        <div className="overflow-x-auto">
            <div className="my-3 flex justify-end gap-2">
                <Button
                    size='sm'
                    onClick={() => handleModalOpen('create')}
                >
                    <Plus />
                    Create User
                </Button>
                <Button
                    size='sm'
                    disabled={!isCreateOrderEnabled()}
                    onClick={handleCreateOrderClick}
                >
                    Create Order
                </Button>
            </div>

            {/* Modify the AlertDialog section */}
            <AlertDialog open={isOrderTypeDialogOpen} onOpenChange={setIsOrderTypeDialogOpen}>
                <AlertDialogContent className="max-w-md">
                    <div className="flex justify-end">
                        <AlertDialogCancel className="w-8 h-8 p-0 rounded-full">✕</AlertDialogCancel>
                    </div>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-2xl font-bold text-center mb-4">
                            Select Order Type
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-center mb-6">
                            Choose how you would like to create your order
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="grid grid-cols-2 gap-4">
                        <Card
                            className="p-4 cursor-pointer hover:border-primary transition-colors"
                            onClick={() => handleOrderTypeSelect('quick')}
                        >
                            <h3 className="font-semibold mb-2">Quick Order</h3>
                            <p className="text-sm text-muted-foreground">
                                Create a simplified order with essential fields only
                            </p>
                        </Card>
                        <Card
                            className="p-4 cursor-pointer hover:border-primary transition-colors"
                            onClick={() => handleOrderTypeSelect('full')}
                        >
                            <h3 className="font-semibold mb-2">Full Order</h3>
                            <p className="text-sm text-muted-foreground">
                                Create a detailed order with all available options
                            </p>
                        </Card>
                    </div>
                </AlertDialogContent>
            </AlertDialog>

            {/* Update the Drawer Content */}
            <Drawer open={isOrderDrawerOpen} onOpenChange={setIsOrderDrawerOpen}>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle className="text-2xl font-extrabold text-center">
                            Order Details
                        </DrawerTitle>
                        <DrawerDescription className="text-center">
                            Create a new order for {selectedUser?.userName}
                        </DrawerDescription>
                    </DrawerHeader>
                    <div className="max-h-[80vh] overflow-y-scroll">
                        {selectedUser && (
                            selectedOrderType === 'quick' ? (
                                <QuickOrderForm
                                    mode="create"
                                    prefilledUser={selectedUser}
                                    userId={selectedUser?.id || ''}
                                    onSuccess={() => {
                                        setIsOrderDrawerOpen(false);
                                        setSelectedUser(null);
                                        setSelectedIds([]);
                                        setSelectedOrderType(null);
                                    }}
                                />
                            ) : (
                                <OrderForm
                                    mode="create"
                                    prefilledUser={selectedUser}
                                    userId={selectedUser?.id || ''}
                                    onSuccess={() => {
                                        setIsOrderDrawerOpen(false);
                                        setSelectedUser(null);
                                        setSelectedIds([]);
                                        setSelectedOrderType(null);
                                    }}
                                />
                            )
                        )}
                    </div>
                </DrawerContent>
            </Drawer>

            {modalState.isModalOpen && (
                <Modal
                    title={
                        modalState.modalType === "verify"
                            ? "Send Verification Email"
                            : modalState.modalType === "approve" ? "Approve User Request" : modalState.modalType == 'activate' ? "Activate User" : "Deactivate User"}
                    content={<></>}
                    modalContent={
                        <div>
                            <p>
                                {modalState.modalType === "verify"
                                    ? "Are you sure you want to send a verification email to this user?"
                                    : modalState.modalType === "approve"
                                        ? "Are you sure you want to approve this User Request ?"
                                        : modalState.modalType == 'activate' ?
                                            "Are you sure you want to Activate this User"
                                            : "Are you sure you want to DeActivate this User ?"}
                            </p>
                            <div className="flex justify-end gap-2 mt-4">
                                <Button variant="outline" onClick={handleCancel}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleConfirm}
                                    disabled={verifyEmailMutation.isPending}
                                >
                                    {verifyEmailMutation.isPending ? "Sending..." : "Proceed"}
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
                    }}
                />
            )}

            {modalState.isModalOpen && modalState.modalType === "create" && (
                <Modal
                    title="Create New User"
                    content={<></>}
                    modalContent={
                        <AdminCreateUser handleCreateUser={handleCreateUser} />
                    }
                    open={modalState.isModalOpen}
                    setOpen={() => {
                        setIsModalState((prev) => ({
                            ...prev,
                            isModalOpen: !prev.isModalOpen,
                        }))
                    }}
                />
            )}

            {updateModalState.user && (
                <UpdateUserModal
                    user={updateModalState.user}
                    isOpen={updateModalState.isOpen}
                    onClose={() => setUpdateModalState({ isOpen: false, user: null })}
                    onUpdate={async () => {
                        refetch(); // Refresh the table data
                    }}
                />
            )}

            <UserTable
                columns={columns}
                data={data as unknown as DetailedUser[]}
                state={{
                    sorting,
                    columnVisibility,
                    rowSelection,
                    columnFilters,
                    pagination,
                }}
                onRowSelectionChange={onRowSelectionChange}
                onColumnFiltersChange={onColumnFiltersChange}
                onColumnVisibilityChange={onColumnVisibilityChange}
                onSortingChange={setSorting}
                manualFiltering={true}
                manualSorting={false}
                manualPagination={true}
                pageCount={paginationInfo?.totalPages}
                onPaginationChange={onPaginationChange}
                rowCount={paginationInfo?.totalItems}
                isLoading={isLoading}
            />
        </div>
    );
};

export default AdminUsersTable;

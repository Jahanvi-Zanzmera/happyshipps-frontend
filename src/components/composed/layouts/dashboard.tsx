"use client";

import {
    Calculator,
    CircleUser,
    ContainerIcon,
    MapPin,
    Package,
    Package2,
    PanelLeft,
    Plus,
    ReceiptIndianRupeeIcon,
    Settings,
    UsersRoundIcon,
    FolderTree,
    LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import React from "react";

import { UserRole } from "@/api/common/shared-types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { getInitials } from "@/helper";
import { queryClient } from "@/lib/query-client";
import { useUserStore } from "@/modules/authentication/store/user";
import OrderForm from "@/modules/orders/create/order-form";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { Badge } from "@/components/ui/badge";
import { countResponsePayload } from "@/api/admin/types";
import { authApi } from "@/api/auth";
import axios from "axios";
import QuickOrderForm from "@/modules/orders/create/quick-order-form";
import { SupportDialog } from "@/components/support/support-dialog";

interface DashboardProps {
    children: React.ReactNode;
    role: UserRole;
}

type BadgeKey = keyof countResponsePayload;

interface DashboardLink {
    href: string;
    icon: LucideIcon;
    label: string;
    roles: UserRole[];
    showBadge?: boolean;
    badgeKey?: BadgeKey;
}

const links: DashboardLink[] = [
    {
        href: "/",
        icon: Package,
        label: "Orders",
        roles: [UserRole.ADMIN, UserRole.ORDER_MANAGER, UserRole.CUSTOMER],
    },
    {
        href: "/billing",
        icon: ReceiptIndianRupeeIcon,
        label: "Billing",
        roles: [UserRole.ADMIN, UserRole.CUSTOMER],
    },
    {
        href: "/weight-discrepancy",
        icon: ContainerIcon,
        label: "Weight Discrepancy",
        roles: [UserRole.ADMIN, UserRole.ORDER_MANAGER],
        showBadge: true,
        badgeKey: 'pendingWeightDiscrepancies' as BadgeKey
    },
    {
        href: "/users",
        icon: UsersRoundIcon,
        label: "Users",
        roles: [UserRole.ADMIN, UserRole.ORDER_MANAGER],
        showBadge: true,
        badgeKey: 'nonApprovedUsers' as BadgeKey
    },
    {
        href: "/tools/service-availability",
        icon: MapPin,
        label: "Tools",
        roles: [UserRole.ADMIN, UserRole.ORDER_MANAGER, UserRole.CUSTOMER],
    },
    {
        href: "/tools/rate-calculator",
        icon: Calculator,
        label: "Tools",
        roles: [UserRole.ADMIN, UserRole.ORDER_MANAGER, UserRole.CUSTOMER],
    },
    {
        href: "/service-rate",
        icon: Settings,
        label: "Service Rates",
        roles: [UserRole.ADMIN, UserRole.ORDER_MANAGER],
    },
    {
        href: "/category",
        icon: FolderTree,
        label: "Category",
        roles: [UserRole.ADMIN, UserRole.ORDER_MANAGER],
    },
];

export const Dashboard: React.FC<DashboardProps> = ({ children, role }) => {
    const { currentUser, setCurrentUser } = useUserStore();

    const router = useRouter();

    const pathname = usePathname();

    const initials = getInitials(currentUser?.userName || "");

    const getPrefix = (role: UserRole) => {
        return role === UserRole.CUSTOMER ? "/customer" : "/admin";
    };

    const prefix = getPrefix(role);

    const handleLogout = () => {
        localStorage.removeItem("jwt_token");
        localStorage.removeItem("refresh_token");

        queryClient.invalidateQueries({ queryKey: ["currentUser"] });

        setCurrentUser(null);
        router.replace("/");
    };

    const handleTokenRefresh = async () => {
        const refreshToken = localStorage.getItem("refresh_token");

        if (!refreshToken) {
            handleLogout();
            return;
        }

        try {
            const response = await authApi.refreshToken({ refreshToken });

            if (!response?.accessToken) {
                throw new Error('Invalid refresh token response');
            }

            const { accessToken, refreshToken: newRefreshToken } = response;

            localStorage.setItem("jwt_token", accessToken);
            localStorage.setItem("refresh_token", newRefreshToken);

            // Update axios default headers
            axios.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;

            return accessToken;
        } catch (error) {
            console.error('Token refresh failed:', error);
            handleLogout();
            return null;
        }
    };

    const { data: counts } = useQuery({
        queryKey: ['counts'],
        queryFn: () => adminApi.getCount(),
        enabled: role !== UserRole.CUSTOMER,
        refetchInterval: 30000,
        refetchOnWindowFocus: true,
        staleTime: 10000
    });

    useEffect(() => {
        // Initial token refresh
        handleTokenRefresh();

        // Set up interval to refresh token
        const refreshInterval = setInterval(() => {
            handleTokenRefresh();
        }, 14 * 60 * 1000); // Refresh every 14 minutes

        return () => clearInterval(refreshInterval);
    }, []);

    const [isSupportOpen, setIsSupportOpen] = React.useState(false);

    return (
        <TooltipProvider>
            <div className="flex min-h-screen w-full h-full flex-col bg-muted/40">
                <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
                    <nav className="flex flex-col items-center gap-4 px-2 py-4">
                        <Link
                            href={`${prefix}`}
                            className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
                        >
                            <Package2 className="h-4 w-4 transition-all group-hover:scale-110" />
                            <span className="sr-only">Happy Shipps</span>
                        </Link>
                        {links.map(
                            (link) =>
                                link.roles.includes(role) && (
                                    <Tooltip key={link.href}>
                                        <TooltipTrigger asChild>
                                            <Link
                                                href={`${prefix}${link.href}`}
                                                className="relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:text-foreground md:h-8 md:w-8"
                                            >
                                                <link.icon className="h-5 w-5" />
                                                {link.showBadge && link.badgeKey && counts && counts[link.badgeKey] > 0 && (
                                                    <Badge
                                                        variant="destructive"
                                                        className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-[10px]"
                                                    >
                                                        {counts[link.badgeKey]}
                                                    </Badge>
                                                )}
                                                <span className="sr-only">{link.label}</span>
                                            </Link>
                                        </TooltipTrigger>
                                        <TooltipContent side="right">
                                            {link.label}
                                        </TooltipContent>
                                    </Tooltip>
                                )
                        )}
                    </nav>
                    <nav className="mt-auto flex flex-col items-center gap-4 px-2 py-4">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={`${prefix}/profile`}
                                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:text-foreground md:h-8 md:w-8 ${pathname === `${prefix}/profile`
                                        ? ""
                                        : "text-muted-foreground"
                                        }`}
                                >
                                    <CircleUser className="h-5 w-5" />
                                    <span className="sr-only">Profile</span>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                Profile
                            </TooltipContent>
                        </Tooltip>
                    </nav>
                </aside>
                <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14 bg-[hsl(0, 0%, 98%)] h-full">
                    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 justify-end py-2 sm:py-0">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button
                                    size="icon"
                                    variant="outline"
                                    className="sm:hidden"
                                >
                                    <PanelLeft className="h-5 w-5" />
                                    <span className="sr-only">Toggle Menu</span>
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="sm:max-w-xs">
                                <nav className="grid gap-6 text-lg font-medium">
                                    <Link
                                        href={`${prefix}`}
                                        className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
                                    >
                                        <Package2 className="h-5 w-5 transition-all group-hover:scale-110" />
                                        <span className="sr-only">
                                            Happy Shipps
                                        </span>
                                    </Link>
                                    {links.map(
                                        (link) =>
                                            link.roles.includes(role) && (
                                                <Link
                                                    key={link.href}
                                                    href={`${prefix}${link.href}`}
                                                    className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                                                >
                                                    <link.icon className="h-5 w-5" />
                                                    {link.label}
                                                </Link>
                                            )
                                    )}
                                </nav>
                            </SheetContent>
                        </Sheet>
                        <div className="flex w-full justify-end items-center gap-4">
                            {role === UserRole.CUSTOMER && (
                                <Drawer>
                                    <DrawerTrigger asChild>
                                        <Button variant="default" size="sm">
                                            <Plus className="h-5 w-5" />
                                            Create Order
                                        </Button>
                                    </DrawerTrigger>
                                    <DrawerContent>
                                        <DrawerHeader>
                                            <DrawerTitle className="text-2xl font-extrabold text-center">
                                                Order Details
                                            </DrawerTitle>
                                            <DrawerDescription className="text-center">
                                                Create a new order to get
                                                started
                                            </DrawerDescription>
                                        </DrawerHeader>
                                        <div className="max-h-[80vh] overflow-y-scroll">
                                            <OrderForm />
                                        </div>
                                    </DrawerContent>
                                </Drawer>
                            )}
                            {role === UserRole.CUSTOMER && (
                                <Drawer>
                                    <DrawerTrigger asChild>
                                        <Button variant="default" size="sm">
                                            <Plus className="h-5 w-5" />
                                            Quick Order
                                        </Button>
                                    </DrawerTrigger>
                                    <DrawerContent>
                                        <DrawerHeader>
                                            <DrawerTitle className="text-2xl font-extrabold text-center">
                                                Order Details
                                            </DrawerTitle>
                                            <DrawerDescription className="text-center">
                                                Create a new order to get
                                                started
                                            </DrawerDescription>
                                        </DrawerHeader>
                                        <div className="max-h-[80vh] overflow-y-scroll">
                                            <QuickOrderForm />
                                        </div>
                                    </DrawerContent>
                                </Drawer>
                            )}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="secondary"
                                        size="icon"
                                        className="rounded-full bg-white text-neutralPurple"
                                    >
                                        <Avatar className="h-8 w-8">
                                            <AvatarFallback className="text-sm bg-white">
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="sr-only">
                                            Toggle user menu
                                        </span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>
                                        My Account
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => setIsSupportOpen(true)}>
                                        Support
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleLogout}>
                                        Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>
                    <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 grow h-full">
                        {children}
                    </main>
                </div>
            </div>
            <SupportDialog open={isSupportOpen} setOpen={setIsSupportOpen} />
        </TooltipProvider>
    );
};

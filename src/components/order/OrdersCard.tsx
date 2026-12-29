/* eslint-disable @typescript-eslint/no-explicit-any */
import LoadingScreen from "@/app/admin/loading";
import { OrderStat, OrderStatItem } from "@/modules/admin/orders/components";
import { ClipboardList, ShoppingCart, UserRoundCheck } from "lucide-react";
import { RefetchOptions } from "@tanstack/react-query";

interface OrdersStatsResponse {
    totalOrders: number;
    pendingOrders: number;
    approvedOrders: number;
    
  }
  
interface OrdersCardProps {
    useOrdersStats: (userId: string) => {
        isLoading: boolean;
        data: OrdersStatsResponse | undefined;
        isError: boolean;
        error: Error | null;
        refetch: (options?: RefetchOptions) => Promise<any>;
        isPending: boolean;
    };
    onTabChange?: (tab: string) => void;
}

function OrdersCard({ useOrdersStats, onTabChange }: OrdersCardProps) {
    const { data, isLoading } = useOrdersStats("admin");
    if (isLoading) return <LoadingScreen />; // Show loading screen while fetching stats
    const stats: OrderStatItem[] = [
        {
            title: "Total Orders",
            value: data?.totalOrders || 0,
            variant: "default",
            icon: ShoppingCart,
        },
        {
            title: "Approved Orders",
            value: data?.approvedOrders || 0,
            variant: "primary-blue",
            icon: UserRoundCheck,
        },
        {
            title: "Pending Orders",
            value: data?.pendingOrders || 0,
            variant: "warning",
            icon: ClipboardList,
            onClick: () => onTabChange?.('store-order')
        },
    ];
    return (<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {stats.map((stat, index) => <OrderStat key={index} stat={stat} className={stat.onClick ? 'cursor-pointer hover:opacity-90' : ''} />)}
    </div>);
}

export default OrdersCard
"use client";

import { OrderStat, OrderStatItem } from "@/modules/admin/orders/components";
import { ClipboardList, ShoppingCart, UserRoundCheck } from "lucide-react";
import { NextPage } from "next";

//TODO: Move this to appropriate files and make values dynamic based on API
import { Card } from "@/components/ui/card";
import { useUserStore } from "@/modules/authentication/store/user";
import LoadingScreen from "../../admin/loading";
import WeightDispensary from "@/modules/admin/orders/components/weight-dispensary/weight-dispensary";
import { useAdminOrderDiscrepancyStats } from "@/modules/admin/orders/hooks/use-admin-weight-discrepancy-stats";


const Page: NextPage = () => {
    const { currentUser } = useUserStore();
    const { data } = useAdminOrderDiscrepancyStats();

    const stats: OrderStatItem[] = [
        {
            title: "Total Desc.",
            value: data?.totalDiscrepancy || 0,
            variant: "default",
            icon: ShoppingCart,
        },
        {
            title: "Approved Desc.",
            value: data?.resolvedDiscrepancy || 0,
            variant: "primary-blue",
            icon: UserRoundCheck,
        },
        {
            title: "Pending Desc.",
            value: data?.pendingDiscrepancy || 0,
            variant: "warning",
            icon: ClipboardList,
        },
    ];

    if (!currentUser) return <LoadingScreen />;

    return (
        <div className="flex flex-col gap-5 max-w-full overflow-auto">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Weight Discrepancy</h1>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {stats.map((stat, index) => (
                    <OrderStat key={index} stat={stat} />
                ))}
            </div>
            <Card className="p-3">
                <WeightDispensary />
            </Card>
        </div>
    );
};

export default Page;

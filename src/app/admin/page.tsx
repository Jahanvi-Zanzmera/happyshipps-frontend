"use client";

import { NextPage } from "next";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StoreOrdersTable from "@/modules/admin/orders/components/store-orders/store-orders-table";
import { useOrdersStats } from "@/modules/admin/orders/hooks/use-orders-stats";
import GeneratedOrdersTable from "@/modules/admin/orders/components/generated-orders/generated-orders";
import ManifestOrdersTable from "@/modules/admin/orders/components/manifest-orders-orders/manifest-orders-table";
import InTransitOrdersTable from "@/modules/admin/orders/components/in-transit-orders/in-transit-orders-table";
import DeliveredOrdersTable from "@/modules/admin/orders/components/delivered-orders/delivered-orders";
import UndeliveredOrdersTable from "@/modules/admin/orders/components/undelivered-orders/undelivered-orders";
import AllOrdersTable from "@/modules/admin/orders/components/all-orders/all-orders";
import { useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import OrdersCard from "@/components/order/OrdersCard";
import OutboundedOrdersTable from "@/modules/admin/orders/components/out-bounded-orders/outbounded-orders-table";
import CancelOrdersTable from "@/modules/admin/orders/components/cancel-orders/cancel-orders";
import PeningOrdersTable from "@/modules/admin/orders/components/pending-orders/pending-orders-table";

const tabs = [
    { value: "store-order", label: "Store Order", Component: StoreOrdersTable },
    { value: "generated", label: "Generated", Component: GeneratedOrdersTable },
    { value: "manifested", label: "Manifested", Component: ManifestOrdersTable },
    { value: "out-bounded", label: "Out Bounded", Component:OutboundedOrdersTable }, // Placeholder for OutBoundedOrdersTable
    { value: "in-transit", label: "In Transit", Component: InTransitOrdersTable },
    { value: "delivered", label: "Delivered", Component: DeliveredOrdersTable },
    { value: "undelivered", label: "Undelivered", Component: UndeliveredOrdersTable },
    { value: "all", label: "All", Component: AllOrdersTable },
    { value: "cancel", label: "Cancelled", Component: CancelOrdersTable },
    { value: "pending", label: "Pending", Component: PeningOrdersTable },
];

const Page: NextPage = () => {

    const [currentTab, setCurrentTab] = useState<string>("store-order");

    return (
        <div className="flex flex-col gap-5 max-w-full overflow-auto">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Orders</h1>
            </div>
            <OrdersCard useOrdersStats={useOrdersStats} />
            <Card>
                <Tabs value={currentTab} onValueChange={setCurrentTab}>
                    <CardHeader>
                        <TabsList className="hidden md:block justify-start w-fit">
                            {tabs.map(({ value, label }) => (
                                <TabsTrigger key={value} value={value}>
                                    {label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        <Select onValueChange={setCurrentTab} value={currentTab}>
                            <SelectTrigger className="md:hidden w-full">
                                <SelectValue placeholder="Select Order Type" />
                            </SelectTrigger>
                            <SelectContent>
                                {tabs.map(({ value, label }) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </CardHeader>
                    <CardContent>
                        {tabs.map(({ value, Component }) => (
                            <TabsContent key={value} value={value}>
                                <Component/>
                            </TabsContent>
                        ))}
                    </CardContent>
                </Tabs>
            </Card>
        </div>
    );
};

export default Page;

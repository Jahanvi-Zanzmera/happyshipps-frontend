"use client";

import { NextPage } from "next";

//TODO: Move this to appropriate files and make values dynamic based on API

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserStore } from "@/modules/authentication/store/user";
import DeliveredOrdersTable from "@/modules/customers/orders/components/delivered-orders/delivered-orders";
import InTransitOrdersTable from "@/modules/customers/orders/components/in-transit-orders/in-transit-orders-table";
import ManifestOrdersTable from "@/modules/customers/orders/components/manifest-orders-orders/manifest-orders-table";
import RFPOrdersTable from "@/modules/customers/orders/components/ready-for-pickup-orders/ready-for-pickup-orders-table";
import StoreOrdersTable from "@/modules/customers/orders/components/store-orders/store-orders-table";
import UndeliveredOrdersTable from "@/modules/customers/orders/components/undelivered-orders/undelivered-orders";
import { useOrdersStats } from "@/modules/customers/orders/hooks/use-orders-stats";
import { useState } from "react";
import LoadingScreen from "./loading";
import OrdersCard from "@/components/order/OrdersCard";
import CancelOrdersTable from "@/modules/customers/orders/components/cancel-orders/cancel-orders";

const tabs = [
    { value: "store-order", label: "Store Order", Component: StoreOrdersTable },
    { value: "ready-for-pickup", label: "Ready For PickUp", Component: RFPOrdersTable },
    { value: "manifested", label: "Manifested", Component: ManifestOrdersTable },
    { value: "in-transit", label: "In Transit", Component: InTransitOrdersTable },
    { value: "delivered", label: "Delivered", Component: DeliveredOrdersTable },
    { value: "undelivered", label: "Undelivered", Component: UndeliveredOrdersTable },
    { value: "cancel", label: "Cancelled", Component: CancelOrdersTable },
];

const Page: NextPage = () => {
    const { currentUser } = useUserStore();
    const [currentTab, setCurrentTab] = useState<string>("store-order");

    if (!currentUser) return <LoadingScreen />;

    return (
        <div className="flex flex-col gap-5 max-w-full overflow-auto">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Orders</h1>
            </div>
            <OrdersCard 
                useOrdersStats={useOrdersStats} 
                onTabChange={setCurrentTab}
            />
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
                                <Component userId={currentUser?.id} />
                            </TabsContent>
                        ))}
                    </CardContent>
                </Tabs>
            </Card>
        </div>
    );
};

export default Page;

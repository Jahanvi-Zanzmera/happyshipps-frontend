"use client";

import OrdersCard from "@/components/order/OrdersCard";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BillSummary from "@/modules/customers/billing/billSummary";
import ShippingCharges from "@/modules/customers/billing/shippingCharges";
import { useOrdersStats } from "@/modules/customers/orders/hooks/use-orders-stats";
import { NextPage } from "next";
import { useState } from "react";

const tabs = [
    { value: "shipping-charge", label: "Shipping Charges", Component: 
        ShippingCharges
     },
    { value: "bill-summary", label: "Bill Summary", Component: BillSummary },
   
];

const Page: NextPage = () => {
    const [currentTab, setCurrentTab] = useState<string>("shipping-charge");

    return (
        <div className="flex flex-col gap-5 max-w-full overflow-auto">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">
                    Bill Summary
                </h1>
            </div>
            <OrdersCard useOrdersStats={useOrdersStats} />
            <Card>
                <Tabs value={currentTab} onValueChange={setCurrentTab}>
                    <CardHeader className="py-2 mt-4">
                        <TabsList className="hidden md:block justify-start w-fit">
                            {tabs.map(({ value, label }) => (
                                <TabsTrigger key={value} value={value}>
                                    {label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        
                    </CardHeader>
                    <CardContent>
                        {tabs.map(({ value, Component }) => (
                            <TabsContent key={value} value={value}>
                                <Component  />
                            </TabsContent>
                        ))}
                    </CardContent>
                </Tabs>
            </Card>
        </div>
    );
};

export default Page;

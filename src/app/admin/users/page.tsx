"use client";

import { NextPage } from "next";
import dynamic from 'next/dynamic';
import { Card, CardContent } from "@/components/ui/card";

// Dynamically import the AdminUsersTable component with SSR disabled
const AdminUsersTable = dynamic(
    () => import("@/modules/admin/users/components/users-table"),
    { ssr: false }
);

const Page: NextPage = () => {
    return (
        <div className="flex flex-col gap-5 max-w-full overflow-auto">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Users</h1>
            </div>
            <Card>
                <CardContent>
                    <AdminUsersTable />
                </CardContent>
            </Card>
        </div>
    );
};

export default Page;

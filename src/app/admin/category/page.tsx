"use client";

import { NextPage } from "next";

//TODO: Move this to appropriate files and make values dynamic based on API
import { Card } from "@/components/ui/card";
import { useUserStore } from "@/modules/authentication/store/user";
import LoadingScreen from "../../admin/loading";
import Category from "@/modules/admin/category/category";


const Page: NextPage = () => {
    const { currentUser } = useUserStore();

    if (!currentUser) return <LoadingScreen />;

    return (
        <div className="flex flex-col gap-5 max-w-full overflow-auto">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Category</h1>
            </div>
            <Card className="p-3">
                <Category />
            </Card>
        </div>
    );
};

export default Page;

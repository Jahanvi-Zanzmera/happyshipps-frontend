"use client";

import { UserRole } from "@/api/common/shared-types";
import { Dashboard } from "@/components/composed/layouts/dashboard";
import { useUserStore } from "@/modules/authentication/store/user";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { currentUser } = useUserStore();
    const router = useRouter();

    useEffect(() => {
        if (
            !currentUser ||
            !["ADMIN", "ORDERMANAGER"].includes(currentUser.role)
        ) {
            return router.push("/");
        }
    }, [currentUser,router]);

    //TODO: Make it dynamic based on user type
    return <Dashboard role={UserRole.ADMIN}>{children}</Dashboard>;
}

"use client";

import { UserRole } from "@/api/common/shared-types";
import { Dashboard } from "@/components/composed/layouts/dashboard";
import { useUserStore } from "@/modules/authentication/store/user";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function CustomerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { currentUser } = useUserStore();
    const router = useRouter();

    useEffect(() => {
        if (!currentUser || currentUser.role !== "CUSTOMER") {
            return router.push("/");
        }
    }, [currentUser, router]);

    return <Dashboard role={UserRole.CUSTOMER}>{children}</Dashboard>;
}

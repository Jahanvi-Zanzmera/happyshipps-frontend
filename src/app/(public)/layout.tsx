"use client";

import { useUserStore } from "@/modules/authentication/store/user";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser } = useUserStore();
  const router = useRouter();

  useEffect(() => {
    if (currentUser) {
      //TODO: Fix it to work with an actual role values
      return router.push(`/${currentUser.role.toLowerCase()}`);
    }
  }, [currentUser,router]);

  return <>{children}</>;
}

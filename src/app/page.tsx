"use client";

import OnBoardingSignIn from "@/modules/authentication/hooks/signIn";
import { useUserStore } from "@/modules/authentication/store/user";
import { NextPage } from "next";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const Page: NextPage = () => {
    const { currentUser } = useUserStore();
    const router = useRouter();

    useEffect(() => {
        if (currentUser) {
            //TODO: Fix it to work with an actual role values
            router.push(`/${currentUser.role.toLowerCase()}`);
        }
    }, [currentUser,router]);

    return <OnBoardingSignIn />;
};

export default Page;

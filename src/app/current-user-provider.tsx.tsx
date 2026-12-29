"use client";

import Loader from "@/components/composed/loader";
import { useCurrentUser } from "@/modules/authentication/hooks/get-current-user";
import { useEffect, useState } from "react";

export const CurrentUserProvider: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => {
    const { query } = useCurrentUser();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // Use useEffect to check localStorage after component mounts (client-side only)
    useEffect(() => {
        setIsLoggedIn(!!localStorage.getItem("jwt_token"));
    }, []);

    // Only show loader if user is logged in and data is still loading
    return isLoggedIn && query.isLoading && !query.isFetched ? <Loader className="h-screen" /> : children;
};

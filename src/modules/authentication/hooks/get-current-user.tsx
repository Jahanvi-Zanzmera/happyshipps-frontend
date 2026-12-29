"use client";

import { UserRole } from "@/api/common/shared-types";
import { userApi } from "@/api/users";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useUserStore } from "../store/user";

interface User {
    id: string;
    userName: string;
    role: UserRole;
    email: string;
    phoneNumber: string;
    updatedAt: string;
    createdAt: string;
}

export const useCurrentUser = () => {
    const { setCurrentUser } = useUserStore();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // Use useEffect to check localStorage after component mounts (client-side only)
    useEffect(() => {
        setIsLoggedIn(!!localStorage.getItem("jwt_token"));
    }, []);

    const query = useQuery<User, Error>({
        queryKey: ["currentUser"],
        queryFn: userApi.getCurrentUser,
        retry: false,
        staleTime: 1, //Invalidate the cache
        enabled: isLoggedIn, // Only run the query if user is logged in
    });

    useEffect(() => {
        if (query.data) {
            const user = {
                ...query.data,
                role: query.data.role.toUpperCase() as UserRole,
            };
            setCurrentUser(user);
            localStorage.setItem("currentUser", JSON.stringify(user));
        }
    }, [query.data, setCurrentUser]);

    return {
        user: query.data
            ? {
                ...query.data,
                role: query.data.role.toUpperCase() as UserRole,
            }
            : null,
        query,
    };
};

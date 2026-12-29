import { ID, UserRole } from "@/api/common/shared-types";
import { create } from "zustand";


export interface User {
  id: ID;
  userName: string;
  role: UserRole;
  email: string;
  phoneNumber: string;
  updatedAt: string;
  createdAt: string;
  shipmentPerDay?: number;
  isActive?:boolean;
  isDeleted?:boolean;
  isVerified?:boolean;
}

interface UserStore {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
}

export const useUserStore = create<UserStore>((set) => {
  const isClient = typeof window !== 'undefined';

  return {
    currentUser: isClient ? JSON.parse(localStorage.getItem("currentUser") || "null") : null,
    setCurrentUser: (user) => {
      if (isClient) {
        if (user) {
          localStorage.setItem("currentUser", JSON.stringify(user));
        } else {
          localStorage.removeItem("currentUser");
        }
      }
      set({ currentUser: user });
    },
  };
});
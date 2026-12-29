import { DashboardIcon } from "@radix-ui/react-icons";

export const sidebarMenu = [
  { path: "/", label: "Home", icon: <DashboardIcon className="w-6 h-6" /> },
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: <DashboardIcon className="w-6 h-6" />,
  },
  {
    path: "/billing",
    label: "Billing",
    icon: <DashboardIcon className="w-6 h-6" />,
  },
];

export const sidebarSecondMenu = [
  {
    path: "/profile",
    label: "Profile",
    icon: <DashboardIcon className="w-6 h-6" />,
  },
  {
    path: "/setting",
    label: "Settings",
    icon: <DashboardIcon className="w-6 h-6" />,
  },
];

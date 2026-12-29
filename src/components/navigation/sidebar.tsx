import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";

import ActiveBarIcon from "@/assets/ActiveBarIcon.svg";
import BillingIcon from "@/assets/BillingIcon.svg";
import ToolsIcon from "@/assets/BriefcaseIcon.svg";
import DashboardIcon from "@/assets/DashboardIcon.svg";
import ProfileIcon from "@/assets/ProfileIcon.svg";
import SettingIcon from "@/assets/SettingIcon.svg";
import WeightDisIcon from "@/assets/WeightDisIcon.svg";

interface NavItem {
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  subItems?: { href: string; label: string }[];
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    icon: DashboardIcon,
    label: "Dashboard",
    subItems: [
      { href: "/dashboard/create-order", label: "Create Order" },
      { href: "/dashboard/store-order", label: "Store Order" },
      { href: "/dashboard/ready-to-dispatch", label: "Ready to Dispatch" },
      { href: "/dashboard/manifest", label: "Manifest" },
      { href: "/dashboard/intransit", label: "Intransit" },
      { href: "/dashboard/delivered", label: "Delivered" },
      { href: "/dashboard/all", label: "All" },
    ],
  },
  {
    href: "/billing",
    icon: BillingIcon,
    label: "Billing",
    subItems: [
      { href: "/billing/shipping-charges", label: "Shipping Charges" },
      { href: "/billing/bill-summary", label: "Bill Summary" },
    ],
  },
  {
    href: "/weight-discrepancy",
    icon: WeightDisIcon,
    label: "Weight Discrepancy",
  },
  {
    href: "/tools",
    icon: ToolsIcon,
    label: "Tools",
    subItems: [
      { href: "/tools/rate-calculator", label: "Rate Calculator" },
      {
        href: "/tools/pincode-serviceability",
        label: "Pincode Serviceability",
      },
    ],
  },
];

const bottomNavItems: NavItem[] = [
  { href: "/profile", icon: ProfileIcon, label: "Profile" },
  { href: "/settings", icon: SettingIcon, label: "Settings" },
];

const NavLink: React.FC<NavItem & { isCollapsed: boolean }> = ({
  href,
  icon: Icon,
  label,
  subItems,
  isCollapsed,
}) => {
  const pathname = usePathname();
  const isActive = pathname.startsWith(href);
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <li className={`mt-5 relative ${isActive ? "text-light-purple" : ""}`}>
      <div className="flex items-center justify-between my-2">
        <Link
          href={href}
          className={`flex items-center space-x-2 font-normal text-txt-black-shade hover:text-light-purple py-2 px-4 rounded transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          {isActive && (
            <ActiveBarIcon
              className="absolute left-[-16px] top-0"
              style={{ transform: "translateY(-4px)" }}
            />
          )}
          <Icon
            className="w-6 h-6"
            style={{ marginLeft: isActive ? "0px" : undefined }}
          />
          {!isCollapsed && (
            <span
              className={`font-medium text-base ${
                isActive ? "text-light-purple" : ""
              }`}
            >
              {label}
            </span>
          )}
        </Link>
        {subItems && !isCollapsed && (
          <button onClick={toggleDropdown} className="p-2">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        )}
      </div>
      {subItems && !isCollapsed && (
        <ul
          className={`ml-8 overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          {subItems.map((item) => (
            <li key={item.href} className="my-2">
              <Link
                href={item.href}
                className={`block py-1 px-2 rounded ${
                  pathname === item.href
                    ? "text-light-purple"
                    : "text-txt-black-shade hover:text-light-purple"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};

const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsCollapsed(!isHovered);
    }, 300);

    return () => clearTimeout(timer);
  }, [isHovered]);

  return (
    <aside
      className={`bg-white h-[90vh] mt-[80px] fixed left-0 top-0 p-4 flex flex-col z-10 border-r border-border-tint-white overflow-y-auto transition-all duration-300 ease-in-out ${
        isCollapsed ? "w-20" : "w-64"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <nav className="flex-grow">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.href} {...item} isCollapsed={isCollapsed} />
          ))}
        </ul>
      </nav>
      <div className="mt-auto">
        <ul className="space-y-1">
          {bottomNavItems.map((item) => (
            <NavLink key={item.href} {...item} isCollapsed={isCollapsed} />
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;

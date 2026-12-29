"use client";
import { sidebarMenu, sidebarSecondMenu } from "@/constants/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Sidebar = () => {
  const pathName = usePathname();

  return (
    <div className="pt-5 border-r-2 pb-16 border-light-gray w-60 fixed left-0 bottom-0 h-[39.5rem]">
      <div className="flex flex-col justify-between h-full">
        <ul className="flex flex-col gap-3">
          {sidebarMenu.map((menuItem, index) => (
            <li className="relative" key={index}>
              {pathName == menuItem.path && (
                <div className="bg-[#9960FF]  w-1.5 h-10 rounded-tr-md rounded-br-md absolute left-0 top-2.5"></div>
              )}

              <Link
                href={menuItem.path}
                className={` ${
                  pathName == menuItem.path ? "text-[#9960FF] bg-[#F7F4FF]" : ""
                } pl-7 pr-5 py-4 flex gap-4  items-center`}
              >
                <div className="w-6 h-6">{menuItem.icon}</div>
                <span className="text-lg font-bold">{menuItem.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="border-t-2 border-light-gray flex flex-col gap-3 pt-5">
          {sidebarSecondMenu.map((menuItem, index) => (
            <li className="relative" key={index}>
              {pathName == menuItem.path && (
                <div className="bg-[#9960FF]  w-1.5 h-10 rounded-tr-md rounded-br-md absolute left-0 top-2.5"></div>
              )}

              <Link
                href={menuItem.path}
                className={` ${
                  pathName == menuItem.path ? "text-[#9960FF] bg-[#F7F4FF]" : ""
                } pl-7 pr-5 py-4 flex gap-4  items-center`}
              >
                {menuItem.icon}
                <span className="text-lg font-bold">{menuItem.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;

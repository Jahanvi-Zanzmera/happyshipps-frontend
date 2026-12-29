"use client";
import { userDropDownMenu } from "@/constants/header";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DownArrowIcon } from "../icons";

const UserDropDown = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3"
      >
        <Image
          src="/assets/images/UserAvatar.png"
          alt="userImage"
          width={48}
          height={48}
          className="rounded-full"
        />
        <div className={isOpen ? "rotate-180" : ""}>
          <DownArrowIcon />
        </div>
      </button>

      {isOpen && (
        <div
          id="dropdownNavbar"
          className="z-10 absolute right-0 mt-2 font-normal overflow-hidden bg-white divide-y divide-gray-100 rounded-lg shadow w-fit"
        >
          <ul className="text-sm text-gray-700 dark:text-gray-400">
            {userDropDownMenu.map((menuItem, index) => (
              <li key={index}>
                <Link
                  href={menuItem.href}
                  className="block px-4 py-2 hover:bg-gray-100"
                >
                  {menuItem.label}{" "}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UserDropDown;

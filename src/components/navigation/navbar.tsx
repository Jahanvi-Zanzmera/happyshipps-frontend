import Image from "next/image";
import Link from "next/link";
import React from "react";

// Importing icons and logo component
import ProfileIcon from "/png/userProfile.png";
import CircleArrowIcon from "@/assets/CircleArrowIcon.svg";
import Line from "@/assets/Line.svg";
import Logo from "@/assets/logo.svg";
import PlusIcon from "@/assets/PlusIcon.svg";
import RuppesIcon from "@/assets/RupeesIcon.svg";
import DropdownIcon from "@/assets/StrokIcon.svg";
import WalletIcon from "@/assets/WalletIcon.svg";

const Navbar: React.FC = () => {
  return (
    <nav className="bg-white fixed top-0 left-0 right-0 flex items-center justify-between py-5 px-5 border-b border-border-tint-white z-20 shadow-sm">
      <div className="flex items-center space-x-4">
        <Logo className="w-9 h-9" />
        <span className="text-2xl font-black text-txt-tint-dark">
          Happy Shipps
        </span>
      </div>

      <div className="flex items-center space-x-6">
        <Link
          href="/dashboard/create-order"
          className="flex items-center space-x-2 text-white bg-light-purple px-4 py-2 rounded-md text-base font-medium hover:bg-purple-600 transition"
        >
          <PlusIcon />
          <span>Create Order</span>
        </Link>

        <div
          className="rounded flex items-center gap-3 p-1"
          style={{
            padding: "13px 13.25px 13px 11.94px",
            borderRadius: "10px",
            border: "1px solid #E5E7EB",
          }}
        >
          <button>
            <WalletIcon />
          </button>
          <button>
            <RuppesIcon />
          </button>
          <button>
            <CircleArrowIcon />
          </button>
        </div>

        <div className="flex items-center">
          <Line />
        </div>

        <div className="flex items-center space-x-2 relative">
          <Image
            src={ProfileIcon}
            alt="User Profile"
            width={32}
            height={32}
            className="rounded-full"
          />
          <DropdownIcon />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

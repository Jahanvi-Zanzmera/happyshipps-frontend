"use client";

import Link from "next/link";
import React from "react";
import Logo from "@/assets/logo";
import "../../styles/custom-colors.css";

interface HeaderProps {
  href: string;
  linkText: string;
  registerText: string;
}

const Header: React.FC<HeaderProps> = ({ href, linkText, registerText }) => {
  return (
    <header className="flex flex-row justify-between items-center w-full box py-4 md:py-8">
      <Link href="/">
        <Logo />
      </Link>
      <nav className="flex items-center space-x-4">
        <Link
          href={href}
          className="text-base md:text-lg txt-light-grey hover:text-black font-normal"
        >
          {linkText}
          <span className="bg-custom-gradient bg-clip-text text-base md:text-lg sm:text-sm text-transparent font-medium underline-custom ml-1 sm:font-normal">
            {registerText}
          </span>
        </Link>
      </nav>
    </header>
  );
};

export default Header;

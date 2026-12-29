import React from "react";
import CheckboxCheckedIcon from "@/assets/checkbox-checked-icon";

interface RememberMeProps {
  checked: boolean;
  onChange: () => void;
}

export const RememberMe: React.FC<RememberMeProps> = ({
  checked,
  onChange,
}) => (
  <label className="flex items-center cursor-pointer">
    <div
      className={`h-5 w-5 rounded-md flex justify-center items-center ${
        checked
          ? "bg-gradient-to-r from-[#F6C094] to-[#A87FFE]"
          : "border border-solid border-border-light-white"
      }`}
      onClick={onChange}
    >
      {checked && <CheckboxCheckedIcon />}
    </div>
    <span className="ml-2 text-gray-700 text-sm sm:text-base">Remember me</span>
  </label>
);

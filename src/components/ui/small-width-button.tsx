import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary";
}

const SmallButton: React.FC<ButtonProps> = ({ className, ...props }) => {
  const baseStyles =
    "p-3 rounded-lg focus:outline-none transition-transform duration-300 ease-in-out";
  const variantStyles = "text-lg text-white bg-[#9960FF] hover:bg-purple-600 transition";

  return (
    <button
      className={`${baseStyles} ${variantStyles} ${className}`}
      {...props}
    />
  );
};

export default SmallButton;

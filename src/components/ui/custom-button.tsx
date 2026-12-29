import React from "react";
import "../../styles/custom-colors.css";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  className?: string;
}

const CustomButton: React.FC<ButtonProps> = ({
  variant = "primary",
  className = "",
  ...props
}) => {
  const baseStyles =
    "w-full py-2 rounded-lg focus:outline-none transition-transform duration-300 ease-in-out";

  const variantStyles =
    variant === "primary"
      ? "text-white primary-gradient hover:from-purple-500 hover:to-orange-400 py-2"
      : "text-white bg-light-purple";

  return (
    <button
      className={`${baseStyles} ${variantStyles} ${className}`}
      {...props}
    />
  );
};

export default CustomButton;

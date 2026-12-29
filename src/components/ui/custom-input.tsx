import { InputFieldProps } from "@/types/InputFieldProps";
import React from "react";

const CustomInput: React.FC<InputFieldProps> = ({
  id,
  name,
  label,
  type,
  value,
  placeholder,
  icon,
  required,
  eyeIcon,
  onEyeIconClick,
  onChange,
  register,
  error,
  subLabel,
  classes,
}) => (
  <div className="flex flex-col gap-[6px] relative">
    <label
      htmlFor={id}
      className={`font-medium text-sm text-grayScale-700 ${classes?.label}`}
    >
      {label}
    </label>
    <div className="relative flex items-center">
      {icon && (
        <div className="absolute inset-y-0 left-0 flex items-center pl-3">
          {icon}
        </div>
      )}

      {type === "textarea" ? (
        <textarea
          rows={2}
          id={id}
          name={name}
          value={value}
          placeholder={placeholder}
          className={`w-full pl-10 pr-10 py-2 border rounded-md focus:outline-none ${
            error ? "border-red-500" : "border-gray-300"
          }  ${classes?.input}`}
          onChange={onChange}
          required={required}
          {...register}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          className={`w-full pl-10 pr-10 py-2 xl:py-3 border rounded-md placeholder:text-grayScale-500 text-grayScale-700 focus:outline-none ${
            classes?.input
          } ${error ? "border-red-500" : "border-gray-300"}`}
          onChange={onChange}
          required={required}
          {...register}
        />
      )}

      {eyeIcon && type !== "textarea" && (
        <div
          className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer"
          onClick={onEyeIconClick}
        >
          {eyeIcon}
        </div>
      )}
    </div>
    {subLabel && (
      <p className="text-xs text-grayScale-500 font-normal">{subLabel}</p>
    )}
    {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}
  </div>
);

export default CustomInput;

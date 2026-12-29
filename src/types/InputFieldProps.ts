import { UseFormRegisterReturn } from "react-hook-form";

interface FieldError {
  message?: string;
  type?: string;
}

export interface InputFieldProps {
  id: string;
  name: string;
  label: string;
  type: string;
  value?: string;
  placeholder: string;
  subLabel?: string;
  showToggle?: boolean;
  required?: boolean;
  options?: { value: string; label: string }[];
  icon?: React.ReactNode;
  eyeIcon?: React.ReactNode;
  onEyeIconClick?: () => void;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  register?: UseFormRegisterReturn<string>;
  error?: FieldError;  // locally defined FieldError
  classes?: {
    label?: string;
    input?: string;
  };
}
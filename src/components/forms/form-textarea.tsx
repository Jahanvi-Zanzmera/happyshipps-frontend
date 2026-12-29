import React from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormTextAreaProps {
  name: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
  error?: string;
}

export function FormTextArea({
  name,
  label,
  value,
  onChange,
  placeholder,
  className,
  required = false,
  error,
}: FormTextAreaProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive-foreground ml-1">*</span>}
      </Label>
      <Textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(error && "border-destructive-foreground")}
      />
      {error && (
        <p className="text-destructive-foreground text-sm mt-1">{error}</p>
      )}
    </div>
  );
}

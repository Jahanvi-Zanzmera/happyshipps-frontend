import React from 'react';
import { useFormContext, Controller, FieldValues, Path } from 'react-hook-form';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormInputProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label: string;
  type?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
}

export function FormInput<TFieldValues extends FieldValues>({
  name,
  label,
  type = 'text',
  placeholder,
  className,
  required = false,
}: FormInputProps<TFieldValues>) {
  const { control, formState: { errors } } = useFormContext<TFieldValues>();

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-destructive-foreground ml-1">*</span>}
      </Label>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            id={name}
            type={type}
            placeholder={placeholder}
            className={cn(errors[name] && "border-destructive-foreground")}
          />
        )}
      />
      {errors[name] && (
        <p className="text-destructive-foreground text-sm mt-1">
          {errors[name]?.message as string}
        </p>
      )}
    </div>
  );
}
import React from 'react';
import { useFormContext, Controller, FieldValues, Path } from 'react-hook-form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

interface FormSelectProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label: string;
  options: Option[];
  className?: string;
  required?: boolean;
}

export function FormSelect<TFieldValues extends FieldValues>({
  name,
  label,
  options,
  className,
  required = false,
}: FormSelectProps<TFieldValues>) {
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
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <SelectTrigger className={cn(errors[name] && "border-destructive-foreground")}>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
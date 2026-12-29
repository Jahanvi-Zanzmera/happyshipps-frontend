import React from 'react';
import { useFormContext, Controller, FieldValues, Path } from 'react-hook-form';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormCheckboxProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>;
  label: string;
  className?: string;
}

export function FormCheckbox<TFieldValues extends FieldValues>({
  name,
  label,
  className,
}: FormCheckboxProps<TFieldValues>) {
  const { control, formState: { errors } } = useFormContext<TFieldValues>();

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Checkbox
            id={name}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
      <Label htmlFor={name}>{label}</Label>
      {errors[name] && (
        <p className="text-destructive-foreground text-sm ml-2">
          {errors[name]?.message as string}
        </p>
      )}
    </div>
  );
}
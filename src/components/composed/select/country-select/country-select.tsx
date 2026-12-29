import React from "react";
import Image from "next/image";
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { countries } from "@/constants/dropDownOptions";
import { DropdownOption } from "@/constants/types";

interface CountrySelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

const CountrySelect: React.FC<CountrySelectProps> = ({
  label,
  value,
  onChange,
  error,
}) => {
  return (
    <FormItem>
      {label && <FormLabel>{label}</FormLabel>}
      <Select onValueChange={onChange} value={value}>
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Select a country" />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          {countries.map((country: DropdownOption) => (
            <SelectItem key={country.value} value={country.value}>
              <div className="flex items-center">
                <Image
                  src={country.image ?? ""}
                  alt={`${country.label} flag`}
                  width={20}
                  height={15}
                  priority
                  className="mr-2"
                />
                {country.label}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FormMessage>{error}</FormMessage>}
    </FormItem>
  );
};

export default CountrySelect;

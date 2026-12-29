import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export interface SelectFieldProps {
    id: string;
    label: string;
    options: { label: string; value: string }[];
    error?: string | null;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
}

const CustomSelect: React.FC<SelectFieldProps & { value: string; onChange: (value: string) => void }> = ({
    id,
    label,
    options,
    error,
    placeholder,
    value,
    onChange,
}) => (
    <div className="flex flex-col gap-[6px] relative">
        <label htmlFor={id} className="font-medium text-sm text-grayScale-700">
            {label}
        </label>
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {options?.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
);

export default CustomSelect;

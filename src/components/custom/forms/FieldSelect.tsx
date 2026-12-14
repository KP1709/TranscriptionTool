import type { ReactNode } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export type FieldSelectOption = {
    label: string;
    value: string;
    disabled?: boolean;
};

type FieldSelectProps = {
    id?: string;
    label: ReactNode;
    labelInfo?: ReactNode;
    items: FieldSelectOption[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    placeholder?: string;
    className?: string;
    triggerClassName?: string;
    contentClassName?: string;
};

const FieldSelect = ({
    id,
    label,
    labelInfo,
    items,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    placeholder = "Select an option",
    className,
    triggerClassName,
    contentClassName,
}: FieldSelectProps) => {
    const handleValueChange = (nextValue: string | null) => {
        if (nextValue !== null) onValueChange?.(nextValue);
    };

    return (
        <Field className={className}>
            <div className="flex items-center gap-1">
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
                {labelInfo}
            </div>
            <Select
                value={value}
                defaultValue={defaultValue}
                onValueChange={handleValueChange}
                disabled={disabled}
            >
                <SelectTrigger id={id} className={`${triggerClassName} bg-white`}>
                    <SelectValue placeholder={placeholder}>
                        {(selectedValue: string | null) =>
                            items.find((item) => item.value === selectedValue)?.label ?? placeholder
                        }
                    </SelectValue>
                </SelectTrigger>
                <SelectContent className={contentClassName}>
                    <SelectGroup>
                        {items.map(({ value, label, disabled: itemDisabled }) => (
                            <SelectItem key={value} value={value} disabled={itemDisabled}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>
        </Field>
    );
};

export default FieldSelect;
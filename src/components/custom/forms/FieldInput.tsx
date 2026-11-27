import type { ReactNode } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export type FieldInputProps = Omit<React.ComponentProps<typeof Input>, "className"> & {
    label: ReactNode;
    className?: string;
    labelClassName?: string;
    inputClassName?: string;
};

const FieldInput = ({
    id,
    name,
    label,
    className,
    labelClassName,
    inputClassName,
    ...inputProps
}: FieldInputProps) => {
    const inputId = id ?? `${name ?? "input"}-field`;

    return (
        <Field className={className}>
            <FieldLabel htmlFor={inputId} className={labelClassName}>
                {label}
            </FieldLabel>
            <Input
                id={inputId}
                name={name}
                className={inputClassName}
                {...inputProps}
            />
        </Field>
    );
};

export default FieldInput;

import { Field, FieldLabel } from "@/components/ui/field";
import {
    Combobox,
    ComboboxChips,
    ComboboxChip,
    ComboboxChipsInput,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxItem,
    ComboboxList,
    ComboboxTrigger,
    ComboboxValue,
    useComboboxAnchor
} from "@/components/ui/combobox";
import type { AudioEvent } from "@/types";

interface FieldMultiSelectComboboxProps {
    id: string;
    label: string;
    options: AudioEvent[];
    value: AudioEvent[];
    onValueChange: (value: AudioEvent[]) => void;
    disabled?: boolean;
}

const FieldMultiSelectCombobox = ({
    id,
    label,
    options,
    value,
    onValueChange,
    disabled = false
}: FieldMultiSelectComboboxProps) => {
    const anchor = useComboboxAnchor();

    return (
        <Combobox
            items={options}
            multiple
            value={value}
            onValueChange={onValueChange}
            disabled={disabled}
        >
            <Field>
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
                <ComboboxValue>
                    {(selected: AudioEvent[]) => (
                        <ComboboxChips ref={anchor}>
                            {selected.map((event) => (
                                <ComboboxChip key={event}>{event}</ComboboxChip>
                            ))}
                            <ComboboxChipsInput
                                id={id}
                                placeholder={selected.length ? "" : "Select audio events"}
                            />
                            <ComboboxTrigger
                                aria-label="Toggle audio event options"
                                className="ml-auto flex size-6 shrink-0 items-center justify-center text-muted-foreground outline-none"
                            />
                        </ComboboxChips>
                    )}
                </ComboboxValue>
            </Field>
            <ComboboxContent anchor={anchor}>
                <ComboboxEmpty>No audio events found.</ComboboxEmpty>
                <ComboboxList>
                    {(event: AudioEvent) => (
                        <ComboboxItem key={event} value={event}>
                            {event}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
};

export default FieldMultiSelectCombobox;

import { CaretDownIcon } from "@phosphor-icons/react/CaretDown";
import { CaretUpIcon } from "@phosphor-icons/react/CaretUp";
import { CheckIcon } from "@phosphor-icons/react/Check";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "brandtree/components/ui/select.tsx";

export default function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
  swatch,
  editor = true,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  swatch?: (value: T) => string;
  editor?: boolean;
}) {
  return (
    <Select<T>
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}>
      <SelectTrigger size="sm" aria-label={label} icon={CaretDownIcon}>
        <SelectValue>
          {swatch && <i style={{ background: swatch(value) }} />}
          <span>{value}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        scrollUpIcon={<CaretUpIcon />}
        scrollDownIcon={<CaretDownIcon />}
        align="end"
        alignItemWithTrigger={false}
        className={editor ? "chrome choices" : undefined}>
        {options.map((option) => (
          <SelectItem key={option} value={option} indicator={<CheckIcon />}>
            {swatch && <i style={{ background: swatch(option) }} />}
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

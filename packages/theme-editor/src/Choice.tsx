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
      <SelectTrigger size="sm" aria-label={label}>
        <SelectValue>{value}</SelectValue>
      </SelectTrigger>
      <SelectContent
        align="end"
        alignItemWithTrigger={false}
        className={editor ? "chrome choices" : undefined}>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {swatch && <i style={{ background: swatch(option) }} />}
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

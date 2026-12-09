import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, onWheel, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    onWheel={(e) => {
      if (type === "number") {
        e.currentTarget.blur();
      }
      onWheel?.(e);
    }}
    className={cn(
      "flex h-11 w-full rounded-lg border border-[#DCE3EA] bg-white px-3 py-2 text-sm text-[#17212B] placeholder:text-[#8A99A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923A] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <div className="relative w-full">
    <select
      ref={ref}
      className={cn(
        "flex h-11 w-full appearance-none rounded-lg border border-[#DCE3EA] bg-white pl-3 pr-9 py-2 text-sm text-[#17212B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923A] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
  </div>
));
Select.displayName = "Select";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[84px] w-full rounded-lg border border-[#DCE3EA] bg-white px-3 py-2 text-sm text-[#17212B] placeholder:text-[#8A99A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923A] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

interface CurrencyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number;
  onValueChange: (valor: number) => void;
}

export function CurrencyInput({ value, onValueChange, className, ...props }: CurrencyInputProps) {
  const exibido = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isFinite(value) ? value : 0);

  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={exibido}
      onChange={(e) => {
        const digitos = e.target.value.replace(/\D/g, "");
        onValueChange(digitos ? Number(digitos) / 100 : 0);
      }}
      className={cn(
        "flex h-11 w-full rounded-lg border border-[#DCE3EA] bg-white px-3 py-2 text-sm text-[#17212B] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923A] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    />
  );
}

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-xs font-semibold text-[#3C4B5B] block mb-1.5", className)}
      {...props}
    />
  );
}

import { cn } from "@/utils/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border-2 border-transparent bg-[var(--prakruti-grey)] px-4 py-3 text-base outline-none transition focus:border-[var(--prakruti-green)] focus:bg-white placeholder:text-[var(--prakruti-grey-mid)]",
        className,
      )}
      {...props}
    />
  );
}

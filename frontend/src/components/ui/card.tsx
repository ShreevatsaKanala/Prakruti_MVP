import { clsx } from "clsx";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={clsx("rounded-2xl border border-slate-200 bg-white p-4 shadow-sm", className)}
      {...props}
    />
  );
}

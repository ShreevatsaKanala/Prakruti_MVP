import { cn } from "@/utils/cn";

interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
}

export function Modal({ className, title, children, ...props }: ModalProps) {
  return (
    <div
      className={cn("rounded-2xl border border-[var(--prakruti-grey)] bg-white p-6 shadow-[var(--prakruti-shadow-lg)]", className)}
      {...props}
    >
      {title ? <h3 className="mb-4 text-xl font-semibold text-[var(--foreground)]">{title}</h3> : null}
      {children}
    </div>
  );
}

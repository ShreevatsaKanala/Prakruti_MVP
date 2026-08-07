import { clsx } from "clsx";

interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
}

export function Modal({ className, title, children, ...props }: ModalProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg" {...props}>
      {title ? <h3 className="mb-3 text-lg font-semibold text-slate-900">{title}</h3> : null}
      <div className={clsx(className)}>{children}</div>
    </div>
  );
}

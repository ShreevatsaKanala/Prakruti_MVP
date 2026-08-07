import Link from "next/link";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/farms", label: "Farms" },
  { href: "/recommendations", label: "Recommendations" },
  { href: "/chat", label: "Chat" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-slate-50 px-4 py-6 md:flex md:flex-col">
      <div className="mb-8 px-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Prakruti</p>
        <p className="mt-1 text-sm text-slate-500">Agricultural decision support</p>
      </div>
      <nav className="flex flex-col gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-slate-900"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold text-slate-900">
          Prakruti
        </Link>
        <div className="text-sm text-slate-500">Farmer decision support</div>
      </div>
    </header>
  );
}

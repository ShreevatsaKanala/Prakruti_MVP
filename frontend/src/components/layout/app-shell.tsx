import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <div className="flex min-h-[calc(100vh-8rem)]">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <main className="flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-6">{children}</main>
          <Footer />
        </div>
      </div>
      <MobileNav />
    </div>
  );
}

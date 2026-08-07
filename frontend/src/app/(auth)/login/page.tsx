import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 py-10">
      <Card className="p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">Login</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">Enter your mobile number</h1>
        <p className="mt-2 text-sm text-slate-600">Authentication will be implemented later.</p>
        <div className="mt-6 space-y-4">
          <Input placeholder="Mobile number" />
          <Button className="w-full">Continue</Button>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Need an account? <Link href="/" className="text-emerald-700">Go back home</Link>
        </p>
      </Card>
    </div>
  );
}

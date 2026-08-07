import { Card } from "@/components/ui/card";

export default function RecommendationsPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Card className="p-6">
        <h1 className="text-2xl font-semibold text-slate-900">Recommendations</h1>
        <p className="mt-2 text-sm text-slate-600">This placeholder page will later display ranked crop suggestions and explanation cards.</p>
      </Card>
    </div>
  );
}

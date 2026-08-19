import { WeatherGlyph } from "@/components/icons/prakruti-icons";
import { cn } from "@/utils/cn";

export function WeatherScene({
  condition,
  temperature,
}: {
  condition: string;
  temperature?: number | null;
}) {
  const key = condition.toLowerCase();
  const rain = key.includes("rain") || key.includes("drizzle") || key.includes("thunder");
  const cloud = key.includes("cloud") || key.includes("overcast") || rain;
  const sky = rain
    ? "from-[#6b7c90] via-[#8aa0b5] to-[#c5d4e0]"
    : cloud
      ? "from-[#7aa0c4] via-[#b7cfe4] to-[#e8f2fa]"
      : "from-[#f0b429] via-[#7ec8e8] to-[#cfefff]";

  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-gradient-to-br p-4", sky)}>
      <div className="absolute right-6 top-4 h-14 w-14 rounded-full bg-[#ffe08a] blur-[1px] animate-cloud" />
      {cloud || rain ? (
        <>
          <div className="absolute left-8 top-8 h-8 w-16 rounded-full bg-white/80 animate-cloud" />
          <div className="absolute left-16 top-12 h-10 w-20 rounded-full bg-white/70 animate-cloud" style={{ animationDelay: "0.6s" }} />
        </>
      ) : null}
      {rain ? (
        <div className="absolute inset-x-8 top-20 flex justify-between">
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className="h-4 w-0.5 rounded-full bg-white/80 animate-rain-drop"
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </div>
      ) : null}
      <div className="relative flex items-end justify-between pt-10">
        <div>
          <p className="text-sm font-semibold text-[#13402a]">{condition}</p>
          {temperature != null ? (
            <p className="text-4xl font-bold text-[#13402a]">{temperature}°C</p>
          ) : null}
        </div>
        <WeatherGlyph condition={condition} size={56} className="text-[#13402a]" />
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { VoiceMicButton } from "@/components/voice/voice-mic-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { IconCheck, IconPlus, IconX } from "@/components/icons/prakruti-icons";
import { CROP_METADATA } from "@/lib/forecast/crop-metadata";
import { ApiError, type SeasonTask, type SeasonJournalEntry, type WeatherIntelligence, type MarketIntelligence, type DigitalTwinData } from "@/lib/api";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

const LIFECYCLE_STAGES = [
  { id: "land_prep", label: "Land prep", icon: "🟤" },
  { id: "sowing", label: "Sowing", icon: "🌱" },
  { id: "germination", label: "Germination", icon: "🌿" },
  { id: "vegetative", label: "Vegetative", icon: "🌿" },
  { id: "flowering", label: "Flowering", icon: "🌼" },
  { id: "grain", label: "Grain/fruit", icon: "🌾" },
  { id: "harvest", label: "Harvest", icon: "🌾" },
];

const CONDITION_LABELS: Record<string, string> = {
  healthy: "Good",
  some_problems: "Fair",
  not_sure: "Unknown",
  serious_losses: "Critical",
};

const AGE_LABELS: Record<string, string> = {
  under_1_month: "Under 1 month",
  "1_2_months": "1–2 months",
  over_2_months: "Over 2 months",
};

function getCurrentStageIndex(seasonPhase: string, ageBand: string | null): number {
  if (seasonPhase === "pre_sowing") return 0;
  if (seasonPhase === "near_harvest") return 5;
  if (ageBand === "under_1_month") return 2;
  if (ageBand === "1_2_months") return 3;
  if (ageBand === "over_2_months") return 4;
  return 1;
}

function getWeekdayRange(daysAhead: number[]): string {
  const now = new Date();
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const start = new Date(now);
  start.setDate(now.getDate() + daysAhead[0]);
  const end = new Date(now);
  end.setDate(now.getDate() + daysAhead[1]);
  return `${dayNames[start.getDay()]} – ${dayNames[end.getDay()]}`;
}

export default function SeasonPage() {
  const t = useFarmerT();
  const { api } = useAuth();
  const [loading, setLoading] = useState(true);

  const [crop, setCrop] = useState("");
  const [ageBand, setAgeBand] = useState<string | null>(null);
  const [condition, setCondition] = useState("—");
  const [hasSown, setHasSown] = useState(false);
  const [seasonPhase, setSeasonPhase] = useState("pre_sowing");
  const [farmId, setFarmId] = useState<string | null>(null);

  const [tasks, setTasks] = useState<SeasonTask[]>([]);
  const [journal, setJournal] = useState<SeasonJournalEntry[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newJournalNote, setNewJournalNote] = useState("");
  const [newJournalDate, setNewJournalDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [taskError, setTaskError] = useState<string | null>(null);
  const [journalError, setJournalError] = useState<string | null>(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [weather, setWeather] = useState<WeatherIntelligence | null>(null);
  const [market, setMarket] = useState<MarketIntelligence | null>(null);
  const [twin, setTwin] = useState<DigitalTwinData | null>(null);

  async function generateWeeklyPlanQuiet(fid: string, cropName: string, w: WeatherIntelligence | null, m: MarketIntelligence | null) {
    try {
      const cropInfo = `Growing ${cropName}`;
      const weatherInfo = w ? `Weather: ${w.temperature}°C, ${w.trend}, humidity ${w.humidity}%` : "Weather data unavailable";
      const marketInfo = m ? `Market: ${cropName} at ₹${m.current_price}/q, trend ${m.trend_indicator}` : "Market data unavailable";
      const prompt = `Generate a practical weekly farming checklist for a Karnataka farmer. ${cropInfo}. ${weatherInfo}. ${marketInfo}. Return a JSON array of 5-8 tasks. Each task: {"title": "short task title", "description": "one sentence", "priority": "high|medium|low", "category": "irrigation|pest|market|soil|general"}. Return ONLY valid JSON array, no markdown formatting, no code blocks.`;
      const response = await api.chatAssistant({ message: prompt, farm_id: fid, language: "en" });
      let parsed: Array<{ title: string; description?: string; priority?: string; category?: string }> = [];
      try {
        let text = response.text.trim();
        text = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        const start = text.indexOf("[");
        const end = text.lastIndexOf("]");
        if (start >= 0 && end > start) parsed = JSON.parse(text.substring(start, end + 1));
      } catch {
        const lines = response.text.split("\n").filter(l => l.trim().length > 5);
        parsed = lines.slice(0, 8).map((line, i) => ({
          title: line.replace(/^[\d\-\*\•]+\.?\s*/, "").trim().slice(0, 80),
          priority: i < 2 ? "high" : "medium",
          category: "general",
        }));
      }
      const valid = parsed.filter(t => t.title);
      if (valid.length > 0) {
        const saved = await Promise.all(valid.map(task =>
          api.createSeasonTask({ farm_id: fid, title: task.title, description: task.description || undefined }).catch(() => null)
        ));
        const newTasks = saved.filter(Boolean) as SeasonTask[];
        setTasks(prev => {
          const ids = new Set(prev.map(t => t.id));
          return [...newTasks.filter(t => !ids.has(t.id)), ...prev];
        });
      }
    } catch {
      // Silent auto-generation - user can add manually
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [onboarding, farms] = await Promise.all([
          api.getOnboardingStatus(),
          api.listFarms(),
        ]);
        const seasonCrop = onboarding.season_crop;
        const phase = onboarding.season_phase ?? "pre_sowing";
        const cropName = seasonCrop?.crop ?? onboarding.previous_season_crop ?? "";
        const age = seasonCrop?.crop_age_band ?? null;
        const cond = seasonCrop?.crop_condition ?? (cropName ? "healthy" : "");

        if (cancelled) return;
        setCrop(cropName);
        setAgeBand(age);
        setCondition(cond ? (CONDITION_LABELS[cond] ?? cond) : "Not yet sown");
        setHasSown(!!seasonCrop?.crop);
        setSeasonPhase(phase);

        const primaryFarm = farms[0];
        if (!primaryFarm) { setLoading(false); return; }
        const fid = primaryFarm.id;
        setFarmId(fid);

        const [tasksData, journalData, weatherData, marketData, twinData] = await Promise.all([
          api.listSeasonTasks(fid).catch(() => []),
          api.listSeasonJournal(fid).catch(() => []),
          api.getWeatherIntelligence(fid).catch(() => null),
          api.getMarketIntelligence(cropName || "tomato", fid).catch(() => null),
          api.getFarmTwin(fid).catch(() => null),
        ]);

        if (cancelled) return;
        setTasks(tasksData);
        setJournal(journalData);
        setWeather(weatherData);
        setMarket(marketData);
        setTwin(twinData);

        if (tasksData.length === 0 && fid && cropName && !cancelled) {
          generateWeeklyPlanQuiet(fid, cropName, weatherData, marketData);
        }
      } catch {
        setLoadError("Unable to load season data. Some features may be unavailable.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [api]);

  const currentStageIdx = useMemo(() => getCurrentStageIndex(seasonPhase, ageBand), [seasonPhase, ageBand]);
  const cropMeta = crop ? CROP_METADATA[crop.toLowerCase()] : null;
  const durationDays = cropMeta ? Math.round((cropMeta.durationDaysMin + cropMeta.durationDaysMax) / 2) : null;

  const pendingTasks = useMemo(() => tasks.filter((t) => t.status === "pending"), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => t.status === "completed"), [tasks]);

  const addTask = useCallback(async () => {
    if (!newTaskTitle.trim() || !farmId) return;
    setTaskError(null);
    try {
      const task = await api.createSeasonTask({ farm_id: farmId, title: newTaskTitle.trim() });
      setTasks((prev) => [task, ...prev]);
      setNewTaskTitle("");
    } catch (err) {
      setTaskError(err instanceof ApiError ? err.message : "Failed to add task. Please try again.");
    }
  }, [api, farmId, newTaskTitle]);

  const toggleTask = useCallback(async (taskId: string) => {
    try {
      const updated = await api.completeSeasonTask(taskId);
      setTasks((prev) => prev.map((t) => t.id === taskId ? updated : t));
    } catch {
      // Toggle failed silently - task stays in current state
    }
  }, [api]);

  const removeTask = useCallback(async (taskId: string) => {
    try {
      await api.deleteSeasonTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch {
      // Delete failed silently - task stays visible
    }
  }, [api]);

  const generateWeeklyPlan = useCallback(async () => {
    if (!farmId) return;
    setGeneratingPlan(true);
    setPlanError(null);
    try {
      const cropInfo = crop ? `Growing ${crop}` : "No crop selected yet";
      const weatherInfo = weather ? `Weather: ${weather.temperature}°C, ${weather.trend}, humidity ${weather.humidity}%` : "Weather data unavailable";
      const marketInfo = market ? `Market: ${crop} at ₹${market.current_price}/q, trend ${market.trend_indicator}` : "Market data unavailable";

      const prompt = `Generate a practical weekly farming checklist for a Karnataka farmer. ${cropInfo}. Location district context available. ${weatherInfo}. ${marketInfo}. Return a JSON array of 5-8 tasks. Each task: {"title": "short task title", "description": "one sentence", "priority": "high|medium|low", "category": "irrigation|pest|market|soil|general"}. Return ONLY valid JSON array, no markdown formatting, no code blocks.`;

      const response = await api.chatAssistant({
        message: prompt,
        farm_id: farmId,
        language: "en",
      });

      let tasks: Array<{ title: string; description?: string; priority?: string; category?: string }> = [];
      try {
        let text = response.text.trim();
        text = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        const start = text.indexOf("[");
        const end = text.lastIndexOf("]");
        if (start >= 0 && end > start) {
          tasks = JSON.parse(text.substring(start, end + 1));
        }
      } catch {
        const lines = response.text.split("\n").filter(l => l.trim().length > 5);
        tasks = lines.slice(0, 8).map((line, i) => ({
          title: line.replace(/^[\d\-\*\•]+\.?\s*/, "").trim().slice(0, 80),
          priority: i < 2 ? "high" : "medium",
          category: "general",
        }));
      }

      const validTasks = tasks.filter(t => t.title);
      if (validTasks.length > 0) {
        const saved = await Promise.all(
          validTasks.map(task =>
            api.createSeasonTask({
              farm_id: farmId,
              title: task.title,
              description: task.description || undefined,
            }).catch(() => null)
          )
        );
        const newTasks = saved.filter(Boolean) as SeasonTask[];
        setTasks(prev => {
          const ids = new Set(prev.map(t => t.id));
          return [...newTasks.filter(t => !ids.has(t.id)), ...prev];
        });
      }
    } catch {
      setPlanError("AI plan generation failed. Please try again or add tasks manually.");
    } finally {
      setGeneratingPlan(false);
    }
  }, [api, farmId, crop, weather, market]);

  const addJournalEntry = useCallback(async () => {
    if (!newJournalNote.trim() || !farmId) return;
    setJournalError(null);
    try {
      const entry = await api.createSeasonJournalEntry({
        farm_id: farmId,
        entry_date: newJournalDate,
        note: newJournalNote.trim(),
        crop: crop || undefined,
        season: seasonPhase || undefined,
        stage_label: LIFECYCLE_STAGES[currentStageIdx]?.label,
      });
      setJournal((prev) => [entry, ...prev]);
      setNewJournalNote("");
    } catch (err) {
      setJournalError(err instanceof ApiError ? err.message : "Failed to save observation. Please try again.");
    }
  }, [api, farmId, newJournalNote, newJournalDate, crop, seasonPhase, currentStageIdx]);

  const removeJournalEntry = useCallback(async (entryId: string) => {
    try {
      await api.deleteSeasonJournalEntry(entryId);
      setJournal((prev) => prev.filter((e) => e.id !== entryId));
    } catch {
      // Delete failed silently - entry stays visible
    }
  }, [api]);

  if (loading) return <Spinner />;

  const healthScore = twin?.health?.score ?? null;
  const healthLabel = twin?.health?.label ?? null;
  const ndviLabel = twin?.satellite?.label ?? null;
  const rainProb = weather?.forecast?.[0]?.rain_probability ? Number(weather.forecast[0].rain_probability) : weather?.rain_probability ? Number(weather.rain_probability) : null;
  const currentTemp = weather?.temperature ? Number(weather.temperature) : null;
  const mandiPrice = market?.current_price ? Number(market.current_price) : null;
  const mandiMSP = market?.msp ? Number(market.msp) : null;
  const trendIndicator = market?.trend_indicator ?? null;

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-8">
      {loadError && (
        <div className="rounded-xl border border-[var(--prakruti-orange)]/30 bg-[var(--prakruti-orange-light)]/30 p-4 text-sm text-[var(--prakruti-orange)]">
          {loadError}
        </div>
      )}
      {/* 1. Season Header */}
      <header className="space-y-1">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">{t("season")}</p>
        <h1 className="text-2xl font-bold text-[var(--foreground)]">
          {crop ? <>{crop.charAt(0).toUpperCase() + crop.slice(1)} — Season</> : "Plan your season"}
        </h1>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">
          {crop
            ? hasSown ? `Currently growing · ${AGE_LABELS[ageBand ?? ""] ?? ageBand ?? "Active"}` : "Pre-sowing stage — prepare for planting"
            : "Select a crop to get personalized seasonal guidance."}
        </p>
        {!crop && (
          <Link href="/recommendations">
            <Button size="sm" className="mt-2">Get recommendation</Button>
          </Link>
        )}
      </header>

      {crop && (
        <>
          {/* 2. Lifecycle Timeline */}
          <Card elevated className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)] mb-3">Crop Lifecycle</p>
            <div className="flex items-center gap-1 overflow-x-auto pb-2">
              {LIFECYCLE_STAGES.map((stage, i) => {
                const status = i < currentStageIdx ? "done" : i === currentStageIdx ? "current" : "upcoming";
                return (
                  <div key={stage.id} className="flex items-center gap-1 min-w-0">
                    <div className={`flex flex-col items-center rounded-xl px-2.5 py-2 text-center min-w-[56px] ${
                      status === "current"
                        ? "bg-[var(--prakruti-green)] text-white shadow-md"
                        : status === "done"
                          ? "bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]"
                          : "bg-[var(--prakruti-grey)]/60 text-[var(--prakruti-grey-mid)]"
                    }`}>
                      <span className="text-base leading-none">{stage.icon}</span>
                      <span className="mt-1 text-[10px] font-semibold leading-tight whitespace-nowrap">{stage.label}</span>
                    </div>
                    {i < LIFECYCLE_STAGES.length - 1 && (
                      <div className={`w-3 h-0.5 rounded ${i < currentStageIdx ? "bg-[var(--prakruti-green)]" : "bg-[var(--prakruti-grey)]"}`} />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--prakruti-grey-dark)]">
              <span>Current: <strong>{LIFECYCLE_STAGES[currentStageIdx]?.label ?? "—"}</strong></span>
              {durationDays && <span>Duration: ~{durationDays} days</span>}
              {ageBand && <span>Age: {AGE_LABELS[ageBand] ?? ageBand}</span>}
            </div>
          </Card>

          {/* 3. This Week's Plan */}
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">This Week&apos;s Plan</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--prakruti-grey-mid)]">{pendingTasks.length} pending</span>
                <Button size="sm" variant="secondary" onClick={() => void generateWeeklyPlan()} disabled={generatingPlan || !farmId}>
                  {generatingPlan ? "Generating..." : "Generate AI Plan"}
                </Button>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Input
                placeholder="Add a task..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void addTask(); }}
                className="flex-1"
              />
              <VoiceMicButton api={api} onTranscript={(text) => setNewTaskTitle((prev) => prev ? `${prev} ${text}` : text)} compact />
              <Button size="sm" onClick={() => void addTask()} disabled={!newTaskTitle.trim()}>
                <IconPlus size={14} />
              </Button>
            </div>
            {taskError && <p className="mt-1 text-xs text-[var(--prakruti-red)]">{taskError}</p>}
            {planError && <p className="mt-1 text-xs text-[var(--prakruti-red)]">{planError}</p>}
            {pendingTasks.length === 0 && completedTasks.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--prakruti-grey-mid)]">No tasks yet. Add what you need to do this week.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {pendingTasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--prakruti-grey)]/50 px-3 py-2.5 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <button type="button" onClick={() => void toggleTask(task.id)} className="h-5 w-5 rounded-full border-2 border-[var(--prakruti-grey-mid)] hover:border-[var(--prakruti-green)] shrink-0" />
                      <span className="truncate">{task.title}</span>
                      {task.due_date && <span className="text-xs text-[var(--prakruti-grey-mid)] whitespace-nowrap">{task.due_date}</span>}
                    </div>
                    <button type="button" onClick={() => void removeTask(task.id)} className="text-[var(--prakruti-grey-mid)] hover:text-[var(--prakruti-red)] shrink-0">
                      <IconX size={14} />
                    </button>
                  </li>
                ))}
                {completedTasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--prakruti-green-light)]/50 px-3 py-2.5 text-sm opacity-70">
                    <div className="flex items-center gap-2 min-w-0">
                      <IconCheck size={14} className="text-[var(--prakruti-green)] shrink-0" />
                      <span className="truncate line-through">{task.title}</span>
                    </div>
                    <button type="button" onClick={() => void removeTask(task.id)} className="text-[var(--prakruti-grey-mid)] hover:text-[var(--prakruti-red)] shrink-0">
                      <IconX size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* 4. Coming Up */}
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)] mb-3">Coming Up</p>
            <div className="flex flex-wrap gap-2">
              {LIFECYCLE_STAGES.slice(currentStageIdx + 1).map((stage) => (
                <span key={stage.id} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--prakruti-grey)]/60 px-3 py-1.5 text-xs font-medium text-[var(--prakruti-grey-dark)]">
                  {stage.icon} {stage.label}
                </span>
              ))}
              {currentStageIdx >= LIFECYCLE_STAGES.length - 1 && (
                <span className="text-xs text-[var(--prakruti-grey-mid)]">Season complete — review outcomes</span>
              )}
            </div>
          </Card>

          {/* 5. Weather-Aware Action Window */}
          {weather && (
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)] mb-3">Best Window This Week</p>
              <div className="flex flex-wrap items-start gap-4">
                <div className="flex-1 min-w-[200px]">
                  <p className="text-sm font-semibold text-[var(--foreground)]">
                    {currentStageIdx <= 1 ? "Field preparation" : currentStageIdx <= 3 ? "Crop monitoring" : "Pre-harvest check"}
                  </p>
                  <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
                    {rainProb !== null && rainProb > 60
                      ? "High rain probability — avoid field work today."
                      : rainProb !== null && rainProb > 30
                        ? "Moderate rain chance — work during dry spells."
                        : "Low rain probability — good conditions for field work."}
                  </p>
                  {currentTemp !== null && (
                    <p className="mt-1 text-xs text-[var(--prakruti-grey-mid)]">
                      {currentTemp}°C · {weather.humidity ?? "—"}% humidity
                    </p>
                  )}
                  <p className="mt-2 text-xs font-medium text-[var(--prakruti-green)]">
                    Recommended: {getWeekdayRange([1, 3])}
                  </p>
                </div>
                <Link href="/dashboard#weather-intelligence">
                  <Button variant="secondary" size="sm">View weather →</Button>
                </Link>
              </div>
            </Card>
          )}

          {/* 6. Harvest Outlook */}
          {crop && (
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)] mb-3">Harvest Outlook</p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Crop</p>
                  <p className="mt-0.5 text-sm font-semibold capitalize">{crop}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Expected harvest</p>
                  <p className="mt-0.5 text-sm font-semibold">{durationDays ? `~${durationDays} days` : "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Current price</p>
                  <p className="mt-0.5 text-sm font-semibold">{mandiPrice ? `₹${mandiPrice.toLocaleString("en-IN")}/q` : "—"}</p>
                  {mandiMSP && <p className="text-[10px] text-[var(--prakruti-grey-mid)]">MSP ₹{mandiMSP.toLocaleString("en-IN")}</p>}
                </div>
                <div>
                  <p className="text-xs text-[var(--prakruti-grey-mid)]">Market signal</p>
                  <p className={`mt-0.5 text-sm font-semibold ${
                    trendIndicator === "up" ? "text-[var(--prakruti-green)]" : trendIndicator === "down" ? "text-[var(--prakruti-red)]" : ""
                  }`}>
                    {trendIndicator === "up" ? "Favorable" : trendIndicator === "down" ? "Weak" : trendIndicator ? "Stable" : "—"}
                  </p>
                </div>
              </div>
              <Link href="/market/intelligence" className="mt-3 inline-block">
                <Button variant="secondary" size="sm">View Price Intelligence →</Button>
              </Link>
            </Card>
          )}

          {/* 7. Field Status */}
          {twin && (
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)] mb-3">Field Status</p>
              <div className="flex flex-wrap items-center gap-4">
                {healthScore !== null && (
                  <div className="text-center">
                    <p className="text-2xl font-bold text-[var(--prakruti-green)]">{healthScore}%</p>
                    <p className="text-xs text-[var(--prakruti-grey-mid)]">Health</p>
                  </div>
                )}
                <div className="flex-1 space-y-1 text-sm">
                  <p>
                    <span className={healthLabel === "Good" ? "text-[var(--prakruti-green)]" : healthLabel === "Critical" ? "text-[var(--prakruti-red)]" : ""}>●</span>{" "}
                    Crop condition: <strong>{condition}</strong>
                  </p>
                  <p>
                    <span className="text-[var(--prakruti-green)]">●</span>{" "}
                    Weather: <strong>{weather?.trend ?? "Stable"}</strong>
                  </p>
                  <p>
                    <span className={ndviLabel ? "text-[var(--prakruti-gold)]" : "text-[var(--prakruti-grey-mid)]"}>●</span>{" "}
                    Satellite: <strong>{ndviLabel ?? "Next NDVI pass pending"}</strong>
                  </p>
                </div>
                <Link href={`/farms/${farmId}`}>
                  <Button variant="secondary" size="sm">View Digital Twin →</Button>
                </Link>
              </div>
            </Card>
          )}

          {/* 8. Season Journal */}
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)] mb-3">Season Journal</p>
            <div className="flex gap-2">
              <input
                type="date"
                value={newJournalDate}
                onChange={(e) => setNewJournalDate(e.target.value)}
                className="rounded-xl border border-[var(--prakruti-grey)] bg-white px-3 py-2 text-sm"
              />
              <Input
                placeholder="Record an observation..."
                value={newJournalNote}
                onChange={(e) => setNewJournalNote(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void addJournalEntry(); }}
                className="flex-1"
              />
              <VoiceMicButton api={api} onTranscript={(text) => setNewJournalNote((prev) => prev ? `${prev} ${text}` : text)} compact />
              <Button size="sm" onClick={() => void addJournalEntry()} disabled={!newJournalNote.trim()}>
                <IconPlus size={14} />
              </Button>
            </div>
            {journalError && <p className="mt-1 text-xs text-[var(--prakruti-red)]">{journalError}</p>}
            {journal.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--prakruti-grey-mid)]">No observations yet. Track your season progress.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {journal.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-3 rounded-xl border border-[var(--prakruti-grey)] p-3">
                    <div className="shrink-0 text-center min-w-[48px]">
                      <p className="text-[10px] uppercase text-[var(--prakruti-grey-mid)]">
                        {new Date(entry.entry_date + "T00:00:00").toLocaleDateString(undefined, { month: "short" })}
                      </p>
                      <p className="text-lg font-bold leading-tight">
                        {new Date(entry.entry_date + "T00:00:00").getDate()}
                      </p>
                    </div>
                    <div className="flex-1 min-w-0">
                      {entry.stage_label && <Badge tone="green" size="sm">{entry.stage_label}</Badge>}
                      <p className="mt-1 text-sm" style={{ overflowWrap: "break-word", wordBreak: "break-word" }}>{entry.note}</p>
                    </div>
                    <button type="button" onClick={() => void removeJournalEntry(entry.id)} className="text-[var(--prakruti-grey-mid)] hover:text-[var(--prakruti-red)] shrink-0">
                      <IconX size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* 9. Cross-links */}
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)] mb-3">Quick Actions</p>
            <div className="flex flex-wrap gap-2">
              <Link href="/observe"><Button variant="secondary" size="sm">Report crop status</Button></Link>
              <Link href="/recommendations"><Button variant="secondary" size="sm">Get recommendation</Button></Link>
              <Link href="/dashboard#weather-intelligence"><Button variant="secondary" size="sm">View weather</Button></Link>
              <Link href="/market/intelligence"><Button variant="secondary" size="sm">Price Intelligence</Button></Link>
              {farmId && <Link href={`/farms/${farmId}`}><Button variant="secondary" size="sm">Digital Twin</Button></Link>}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

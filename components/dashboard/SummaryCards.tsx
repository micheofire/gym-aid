import { Dumbbell, Calendar, TrendingUp, Scale } from "lucide-react";
import { formatVolume } from "@/lib/utils";

interface SummaryCardsProps {
  sessionsThisWeek: number;
  totalSessions: number;
  totalVolume: number;
  bodyWeight: number | null;
  totalWorkoutDays: number;
}

export function SummaryCards({
  sessionsThisWeek,
  totalSessions,
  totalVolume,
  bodyWeight,
  totalWorkoutDays,
}: SummaryCardsProps) {
  const cards = [
    {
      label: "This Week",
      value: `${sessionsThisWeek} / ${totalWorkoutDays}`,
      icon: Calendar,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      label: "Total Sessions",
      value: totalSessions.toString(),
      icon: Dumbbell,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Total Volume",
      value: formatVolume(totalVolume),
      icon: TrendingUp,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    {
      label: "Body Weight",
      value: bodyWeight ? `${bodyWeight} kg` : "—",
      icon: Scale,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map(({ label, value, icon: Icon, color, bg }) => (
        <div
          key={label}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
        >
          <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-3`}>
            <Icon className={`w-4 h-4 ${color}`} />
          </div>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-xs text-zinc-500 mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  );
}

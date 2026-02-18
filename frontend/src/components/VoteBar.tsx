import { getPartyColor } from "@/lib/parties";

interface VoteBarProps {
  partyCode: string;
  votes: number;
  percentage: number;
  maxPercentage?: number;
  showValues?: boolean;
}

export default function VoteBar({
  partyCode,
  votes,
  percentage,
  maxPercentage = 100,
  showValues = true,
}: VoteBarProps) {
  const color = getPartyColor(partyCode);
  const width = (percentage / maxPercentage) * 100;

  return (
    <div className="flex items-center gap-3">
      <span className="w-12 text-sm font-semibold text-gray-300">
        {partyCode}
      </span>
      <div className="flex-1 h-8 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out flex items-center justify-end pr-2"
          style={{ width: `${width}%`, backgroundColor: color }}
        >
          {width > 15 && (
            <span className="text-xs font-semibold text-white/90">
              {percentage.toFixed(1)}%
            </span>
          )}
        </div>
      </div>
      {showValues && (
        <span className="w-24 text-right text-sm text-gray-400">
          {votes.toLocaleString()}
        </span>
      )}
    </div>
  );
}

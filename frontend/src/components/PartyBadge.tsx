import { getPartyConfig } from "@/lib/parties";

interface PartyBadgeProps {
  partyCode: string;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
}

export default function PartyBadge({
  partyCode,
  size = "md",
  showName = false,
}: PartyBadgeProps) {
  const party = getPartyConfig(partyCode);

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-2 text-base",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${sizeClasses[size]}`}
      style={{ backgroundColor: party.color, color: party.textColor }}
    >
      {partyCode}
      {showName && <span className="font-normal">({party.name})</span>}
    </span>
  );
}

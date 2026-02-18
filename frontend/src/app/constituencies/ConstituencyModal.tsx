"use client";

import { useEffect } from "react";
import { Constituency } from "@/types/api";
import { getPartyName } from "@/lib/parties";
import PartyBadge from "@/components/PartyBadge";
import VoteBar from "@/components/VoteBar";

interface ConstituencyModalProps {
  constituency: Constituency;
  onClose: () => void;
}

export default function ConstituencyModal({
  constituency,
  onClose,
}: ConstituencyModalProps) {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const maxPercentage = Math.max(
    ...constituency.parties.map((p) => p.percentage)
  );

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#1a1a2e] rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold">{constituency.name}</h2>
            <p className="text-gray-400 mt-1">
              Total votes: {constituency.totalVotes.toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl leading-none p-1"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-100px)]">
          {/* Winner Section */}
          {constituency.winner && (
            <div className="mb-8 p-5 bg-white/5 rounded-xl">
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
                🏆 Winner
              </h3>
              <div className="flex items-center gap-4">
                <PartyBadge
                  partyCode={constituency.winner.partyCode}
                  size="lg"
                />
                <div>
                  <p className="font-semibold text-lg">
                    {getPartyName(constituency.winner.partyCode)}
                  </p>
                  <p className="text-gray-400">
                    {constituency.winner.votes.toLocaleString()} votes (
                    {constituency.winner.percentage}%)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* All Results */}
          <div>
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-4">
              📊 Vote Distribution
            </h3>
            <div className="space-y-3">
              {constituency.parties.map((party) => (
                <VoteBar
                  key={party.partyCode}
                  partyCode={party.partyCode}
                  votes={party.votes}
                  percentage={party.percentage}
                  maxPercentage={maxPercentage}
                />
              ))}
            </div>
          </div>

          {/* Vote Breakdown Table */}
          <div className="mt-8">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-4">
              📋 Detailed Results
            </h3>
            <div className="bg-white/5 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-400 border-b border-white/10">
                    <th className="px-4 py-3">Party</th>
                    <th className="px-4 py-3 text-right">Votes</th>
                    <th className="px-4 py-3 text-right">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {constituency.parties.map((party, index) => (
                    <tr
                      key={party.partyCode}
                      className={
                        index < constituency.parties.length - 1
                          ? "border-b border-white/5"
                          : ""
                      }
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <PartyBadge partyCode={party.partyCode} size="sm" />
                          <span className="text-gray-300">
                            {getPartyName(party.partyCode)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {party.votes.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400">
                        {party.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

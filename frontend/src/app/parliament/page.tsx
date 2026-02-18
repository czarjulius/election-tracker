"use client";

import { useState, useEffect } from "react";
import { getTotalResults } from "@/lib/api";
import { TotalResultsResponse } from "@/types/api";
import { getPartyColor, getPartyName } from "@/lib/parties";
import PartyBadge from "@/components/PartyBadge";
import StatCard from "@/components/StatCard";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function ParliamentPage() {
  const [data, setData] = useState<TotalResultsResponse["data"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getTotalResults();
      if (response.success) {
        setData(response.data);
      } else {
        setError("Failed to load results");
      }
    } catch (err) {
      setError("Failed to connect to the server");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading parliament data..." />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
          <p className="text-red-400 text-lg">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-300 transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!data || data.summary.totalConstituencies === 0) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <p className="text-gray-400 text-lg">No election data available.</p>
        <p className="text-gray-500 mt-2">Upload results to see parliament distribution.</p>
      </div>
    );
  }

  const totalSeats = data.seatsByParty.reduce((sum, p) => sum + p.mps, 0);
  const leadingParty = data.seatsByParty[0];
  const majority = Math.ceil(totalSeats / 2) + 1;
  const leadingPartyHasMajority = leadingParty && leadingParty.mps >= majority;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Parliament Distribution</h1>
        <p className="text-gray-400">
          Live seat allocation and vote totals across all parties
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Seats"
          value={totalSeats}
          icon="🪑"
        />
        <StatCard
          title="Total Votes"
          value={data.summary.totalVotes}
          icon="🗳️"
        />
        <StatCard
          title="Constituencies"
          value={data.summary.totalConstituencies}
          icon="🏛️"
        />
        <StatCard
          title="For Majority"
          value={majority}
          icon="⚖️"
        />
      </div>

      {/* Leading Party Banner */}
      {leadingParty && (
        <div
          className="p-6 rounded-2xl mb-8"
          style={{
            background: `linear-gradient(135deg, ${getPartyColor(leadingParty.partyCode)}33 0%, ${getPartyColor(leadingParty.partyCode)}11 100%)`,
            borderLeft: `4px solid ${getPartyColor(leadingParty.partyCode)}`,
          }}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <PartyBadge partyCode={leadingParty.partyCode} size="lg" />
              <div>
                <p className="text-sm text-gray-400">Leading Party</p>
                <p className="text-2xl font-bold">
                  {getPartyName(leadingParty.partyCode)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold">{leadingParty.mps}</p>
              <p className="text-sm text-gray-400">
                {leadingPartyHasMajority ? (
                  <span className="text-green-400">✓ Majority achieved</span>
                ) : (
                  <span>{majority - leadingParty.mps} seats short of majority</span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Parliament Hemicycle Visualization */}
      <div className="bg-white/5 rounded-2xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-6">Seat Distribution</h2>
        <ParliamentHemicycle seats={data.seatsByParty} totalSeats={totalSeats} />
      </div>

      {/* Detailed Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seats by Party */}
        <div className="bg-white/5 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-6">🪑 Seats by Party</h2>
          <div className="space-y-4">
            {data.seatsByParty.map((party) => (
              <div key={party.partyCode} className="flex items-center gap-4">
                <PartyBadge partyCode={party.partyCode} />
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-300">
                      {getPartyName(party.partyCode)}
                    </span>
                    <span className="font-semibold">{party.mps} MPs</span>
                  </div>
                  <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(party.mps / totalSeats) * 100}%`,
                        backgroundColor: getPartyColor(party.partyCode),
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Votes by Party */}
        <div className="bg-white/5 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-6">📊 Vote Share</h2>
          <div className="space-y-4">
            {data.votesByParty.map((party) => {
              const percentage = (party.totalVotes / data.summary.totalVotes) * 100;
              return (
                <div key={party.partyCode} className="flex items-center gap-4">
                  <PartyBadge partyCode={party.partyCode} />
                  <div className="flex-1">
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-300">
                        {getPartyName(party.partyCode)}
                      </span>
                      <span className="font-semibold">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: getPartyColor(party.partyCode),
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-gray-500 w-20 text-right">
                    {(party.totalVotes / 1000).toFixed(0)}k
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="mt-8 text-center">
        <button
          onClick={fetchData}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 transition-colors"
        >
          🔄 Refresh Results
        </button>
      </div>
    </div>
  );
}

// Parliament Hemicycle Visualization Component
function ParliamentHemicycle({
  seats,
  totalSeats,
}: {
  seats: { partyCode: string; mps: number }[];
  totalSeats: number;
}) {
  // Create seat blocks for visualization
  const seatBlocks = seats.flatMap((party) =>
    Array(party.mps).fill(party.partyCode)
  );

  // Calculate rows for hemicycle effect
  const rows = 5;
  const seatsPerRow = Math.ceil(totalSeats / rows);

  return (
    <div className="relative">
      {/* Hemicycle Container */}
      <div className="flex flex-col items-center gap-2 py-4">
        {Array.from({ length: rows }).map((_, rowIndex) => {
          const startIdx = rowIndex * seatsPerRow;
          const rowSeats = seatBlocks.slice(startIdx, startIdx + seatsPerRow);
          // Outer rows are wider
          const rowWidth = 60 + rowIndex * 10;

          return (
            <div
              key={rowIndex}
              className="flex justify-center gap-1 flex-wrap"
              style={{ width: `${rowWidth}%` }}
            >
              {rowSeats.map((partyCode, seatIdx) => (
                <div
                  key={`${rowIndex}-${seatIdx}`}
                  className="w-3 h-3 rounded-full transition-all hover:scale-125"
                  style={{ backgroundColor: getPartyColor(partyCode) }}
                  title={getPartyName(partyCode)}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-6 pt-4 border-t border-white/10">
        {seats.map((party) => (
          <div key={party.partyCode} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: getPartyColor(party.partyCode) }}
            />
            <span className="text-sm text-gray-400">
              {party.partyCode}: {party.mps}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

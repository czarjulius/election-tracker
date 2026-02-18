"use client";

import { useState, useEffect, useCallback } from "react";
import { getConstituencies } from "@/lib/api";
import { Constituency, Pagination } from "@/types/api";
import PartyBadge from "@/components/PartyBadge";
import LoadingSpinner from "@/components/LoadingSpinner";
import ConstituencyModal from "./ConstituencyModal";

export default function ConstituenciesPage() {
  const [constituencies, setConstituencies] = useState<Constituency[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [selectedConstituency, setSelectedConstituency] =
    useState<Constituency | null>(null);

  const fetchData = useCallback(async (searchTerm: string, page: number = 1, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const response = await getConstituencies(searchTerm || undefined, page);
      if (response.success) {
        if (append) {
          setConstituencies(prev => [...prev, ...response.data]);
        } else {
          setConstituencies(response.data);
        }
        setPagination(response.pagination);
      } else {
        setError("Failed to load constituencies");
      }
    } catch (err) {
      setError("Failed to connect to the server");
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  const handleLoadMore = () => {
    if (pagination && pagination.hasNext) {
      fetchData(search, pagination.page + 1, true);
    }
  };

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchData(search, 1, false);
    }, 300);

    return () => clearTimeout(debounce);
  }, [search, fetchData]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Constituency Results</h1>
        <p className="text-gray-400">
          View detailed election results for each constituency
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search constituencies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
        />
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
          <p className="text-red-400">{error}</p>
          <button
            onClick={() => fetchData(search)}
            className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && <LoadingSpinner message="Loading constituencies..." />}

      {/* Empty State */}
      {!loading && !error && constituencies.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">No constituencies found.</p>
          <p className="text-gray-500 mt-2">
            {search
              ? "Try a different search term."
              : "Upload results to get started."}
          </p>
        </div>
      )}

      {/* Constituencies Grid */}
      {!loading && constituencies.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {constituencies.map((constituency) => (
            <button
              key={constituency.id}
              onClick={() => setSelectedConstituency(constituency)}
              className="text-left p-5 bg-white/5 rounded-xl border border-white/10 hover:border-cyan-500/50 transition-all hover:bg-white/[0.07]"
            >
              <h3 className="font-semibold text-lg mb-3 line-clamp-1">
                {constituency.name}
              </h3>

              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-400">Winner</span>
                {constituency.winner ? (
                  <div className="flex items-center gap-2">
                    <PartyBadge partyCode={constituency.winner.partyCode} />
                    <span className="text-sm text-gray-300">
                      {constituency.winner.percentage}%
                    </span>
                  </div>
                ) : (
                  <span className="text-gray-500">—</span>
                )}
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Total votes</span>
                <span className="text-gray-300">
                  {constituency.totalVotes.toLocaleString()}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-white/10">
                <div className="flex gap-1 flex-wrap">
                  {constituency.parties.slice(0, 5).map((party) => (
                    <PartyBadge
                      key={party.partyCode}
                      partyCode={party.partyCode}
                      size="sm"
                    />
                  ))}
                  {constituency.parties.length > 5 && (
                    <span className="text-xs text-gray-500 px-2 py-0.5">
                      +{constituency.parties.length - 5}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Results Count & Load More */}
      {!loading && constituencies.length > 0 && pagination && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="text-gray-500 text-sm">
            Showing {constituencies.length} of {pagination.total} constituencies
          </div>
          
          {pagination.hasNext && (
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {loadingMore ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </>
              ) : (
                `Load More (${pagination.total - constituencies.length} remaining)`
              )}
            </button>
          )}
        </div>
      )}

      {/* Constituency Detail Modal */}
      {selectedConstituency && (
        <ConstituencyModal
          constituency={selectedConstituency}
          onClose={() => setSelectedConstituency(null)}
        />
      )}
    </div>
  );
}

import Link from "next/link";

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center py-16">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
          Election Results Tracker
        </h1>
        <p className="text-xl text-gray-400 mb-12">
          Real-time monitoring of UK election results
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/constituencies"
            className="group p-8 bg-white/5 rounded-2xl border border-white/10 hover:border-cyan-500/50 transition-all"
          >
            <div className="text-4xl mb-4">🏛️</div>
            <h2 className="text-2xl font-semibold mb-2 group-hover:text-cyan-400 transition-colors">
              Constituency View
            </h2>
            <p className="text-gray-400">
              Explore detailed results for each constituency including vote
              distribution and winning party.
            </p>
          </Link>

          <Link
            href="/parliament"
            className="group p-8 bg-white/5 rounded-2xl border border-white/10 hover:border-teal-500/50 transition-all"
          >
            <div className="text-4xl mb-4">🪑</div>
            <h2 className="text-2xl font-semibold mb-2 group-hover:text-teal-400 transition-colors">
              Parliament View
            </h2>
            <p className="text-gray-400">
              See how parliamentary seats are distributed across all parties
              with live totals.
            </p>
          </Link>
        </div>

        <div className="mt-12">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-teal-500 text-gray-900 rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            <span>📤</span>
            Upload Results File
          </Link>
        </div>
      </div>
    </div>
  );
}

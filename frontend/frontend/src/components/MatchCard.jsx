import { Link } from "react-router-dom";

export default function MatchCard({ match }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 hover:border-green-400 transition">
      <div className="flex justify-between items-center mb-5">
        <span className="text-sm text-slate-400">{match.format}</span>

        <span
          className={`text-xs px-3 py-1 rounded-full ${
            match.status === "live"
              ? "bg-red-500/20 text-red-400"
              : "bg-slate-700 text-slate-300"
          }`}
        >
          {match.status?.toUpperCase()}
        </span>
      </div>

      <div className="flex justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">{match.teamA.name}</h2>
          <p className="text-slate-400">{match.teamA.shortName}</p>
        </div>

        <span className="text-slate-500 font-bold">VS</span>

        <div className="text-right">
          <h2 className="text-xl font-bold">{match.teamB.name}</h2>
          <p className="text-slate-400">{match.teamB.shortName}</p>
        </div>
      </div>

      <p className="text-sm text-slate-400 mt-5">{match.venue}</p>

      <Link
        to={`/match/${match.matchId}`}
        className="block text-center bg-green-500 hover:bg-green-600 text-black font-bold py-3 rounded-lg mt-5"
      >
        View Match
      </Link>
    </div>
  );
}

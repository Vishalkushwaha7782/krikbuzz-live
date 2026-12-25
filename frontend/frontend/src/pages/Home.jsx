import { useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import MatchCard from "../components/MatchCard";

export default function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const { data } = await api.get("/matches");
        setMatches(data.matches || []);
      } catch (err) {
        setError("Unable to load matches. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-5 py-10">
        <div className="mb-10">
          <p className="text-green-400 font-semibold tracking-widest">
            LIVE CRICKET CENTER
          </p>

          <h1 className="text-4xl font-extrabold mt-3">
            Cricket. Live. Every Ball.
          </h1>

          <p className="text-slate-400 mt-3">
            Follow live scores, match commentary and predictions.
          </p>
        </div>

        <h2 className="text-2xl font-bold mb-6">Matches</h2>

        {loading && <p className="text-slate-400">Loading matches...</p>}

        {error && <p className="text-red-400">{error}</p>}

        {!loading && !error && matches.length === 0 && (
          <p className="text-slate-400">No matches available.</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match) => (
            <MatchCard key={match._id} match={match} />
          ))}
        </div>
      </main>
    </div>
  );
}

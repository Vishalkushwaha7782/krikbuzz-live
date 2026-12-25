import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function Leaderboard() {
  const { id } = useParams();
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await api.get(`/matches/${id}/leaderboard`);
        setPlayers(data.leaderboard || []);
      } catch (error) {
        console.error("Leaderboard error:", error);
      }
    };

    fetchLeaderboard();
  }, [id]);

  return (
    <section className="bg-slate-900 border border-slate-700 rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-5">🏆 Leaderboard</h2>

      {players.length === 0 ? (
        <p className="text-slate-400">No predictions yet.</p>
      ) : (
        players.map((player, index) => (
          <div
            key={player.userId}
            className="flex justify-between items-center border-b border-slate-700 py-3"
          >
            <div>
              <span className="text-green-400 mr-3">#{index + 1}</span>
              {player.name}
            </div>
            <span className="font-bold">{player.totalPoints} pts</span>
          </div>
        ))
      )}
    </section>
  );
}

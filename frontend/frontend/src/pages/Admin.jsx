import { useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";

export default function Admin() {
  const { id } = useParams();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const startSimulation = async () => {
    setLoading(true);
    setMessage("");

    try {
      const { data } = await api.post(`/matches/${id}/simulate`);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-3xl mx-auto p-6">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8">
          <h1 className="text-3xl font-bold text-green-400">Admin Dashboard</h1>

          <p className="text-slate-400 mt-3">Manage the demo live match.</p>

          <button
            onClick={startSimulation}
            disabled={loading}
            className="mt-8 w-full bg-green-500 text-black font-bold p-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Starting..." : "Start Ball Simulation"}
          </button>

          {message && <p className="mt-4 text-green-400">{message}</p>}
        </div>
      </main>
    </div>
  );
}

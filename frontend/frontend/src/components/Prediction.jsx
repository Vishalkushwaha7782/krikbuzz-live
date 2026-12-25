import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function Prediction({ innings = 1, legalBalls = 0 }) {
  const { id } = useParams();

  const [bucket, setBucket] = useState("0-5");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const completedOvers = Math.floor(legalBalls / 6);
  const over = legalBalls % 6 === 0 ? completedOvers : completedOvers + 1;

  const matchOver = over >= 20;

  useEffect(() => {
    setMessage("");
  }, [innings, over]);

  const submitPrediction = async (e) => {
    e.preventDefault();

    if (matchOver) return;

    setLoading(true);
    setMessage("");

    try {
      const { data } = await api.post(`/matches/${id}/predictions`, {
        innings: Number(innings),
        over: Number(over),
        bucket,
      });

      setMessage(data.message || "Prediction submitted!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to submit prediction.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-slate-900 border border-slate-700 rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-5">Predict Over Runs</h2>

      <form onSubmit={submitPrediction} className="space-y-4">
        <div>
          <label className="block mb-2 text-sm">Current Innings</label>
          <div className="w-full p-3 bg-slate-800 rounded-lg">
            Innings {innings}
          </div>
        </div>

        <div>
          <label className="block mb-2 text-sm">Over Number</label>
          <div className="w-full p-3 bg-slate-800 rounded-lg">
            {matchOver ? "Innings completed" : over}
          </div>
        </div>

        <div>
          <label className="block mb-2 text-sm">Expected Runs</label>

          <div className="grid grid-cols-3 gap-2">
            {["0-5", "6-10", "11+"].map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setBucket(item)}
                className={`p-3 rounded-lg font-bold ${
                  bucket === item ? "bg-green-500 text-black" : "bg-slate-800"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || matchOver}
          className="w-full bg-green-500 text-black font-bold p-3 rounded-lg disabled:opacity-50"
        >
          {loading
            ? "Submitting..."
            : matchOver
              ? "Innings Completed"
              : "Submit Prediction"}
        </button>
      </form>

      {message && <p className="mt-4 text-sm text-green-400">{message}</p>}
    </section>
  );
}

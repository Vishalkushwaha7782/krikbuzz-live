import { useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function AskMatch() {
  const { id } = useParams();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");

    try {
      const { data } = await api.post(`/matches/${id}/ask`, {
        question,
      });
      setAnswer(data.answer);
    } catch (error) {
      setAnswer(error.response?.data?.message || "Unable to answer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-slate-900 border border-slate-700 rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-4">Ask Match</h2>

      <form onSubmit={handleAsk} className="flex flex-col gap-3">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about score, wickets or overs..."
          className="w-full bg-slate-800 rounded-lg p-3 outline-none"
        />

        <button
          disabled={loading}
          className="bg-green-500 text-black font-bold p-3 rounded-lg"
        >
          {loading ? "Thinking..." : "Ask Question"}
        </button>
      </form>

      {answer && (
        <div className="mt-4 bg-slate-800 p-4 rounded-lg">
          <p className="text-green-400 font-semibold mb-2">Answer</p>
          <p>{answer}</p>
        </div>
      )}
    </section>
  );
}

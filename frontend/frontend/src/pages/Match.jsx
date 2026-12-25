import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Prediction from "../components/Prediction";
import Leaderboard from "../components/Leaderboard";
import Chat from "../components/Chat";
import AskMatch from "../components/AskMatch";

export default function Match() {
  const { id } = useParams();

  const [match, setMatch] = useState(null);
  const [score, setScore] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let socket;
    let active = true;
    let lastSeq = 0;
    let currentInnings = 1;

    const loadMatch = async () => {
      try {
        const [matchesRes, scoreRes, ballsRes] = await Promise.all([
          api.get("/matches"),
          api.get(`/matches/${id}/score`),
          api.get(`/matches/${id}/balls?since=0`),
        ]);

        if (!active) return;

        const currentMatch = matchesRes.data.matches.find(
          (item) => item.matchId === id,
        );

        setMatch(currentMatch);
        setScore(scoreRes.data.score);

        currentInnings = scoreRes.data.score.innings;

        const initialBalls = ballsRes.data.balls || [];
        setBalls(initialBalls);

        lastSeq = initialBalls.length
          ? Math.max(...initialBalls.map((ball) => ball.seq))
          : 0;

        socket = new WebSocket(
          `${import.meta.env.VITE_WS_URL || "ws://localhost:5000"}/ws?matchId=${id}&since=${lastSeq}`,
        );

        socket.onmessage = async (event) => {
          if (!active) return;

          const data = JSON.parse(event.data);

          if (data.type !== "ball") return;

          const ball = data.ball;

          setBalls((previous) =>
            previous.some((item) => item.seq === ball.seq)
              ? previous
              : [...previous, ball],
          );

          if (ball.seq <= lastSeq) return;
          lastSeq = ball.seq;

          // Detect innings change
          if (ball.innings !== currentInnings) {
            currentInnings = ball.innings;

            try {
              const [scoreData, matchesData] = await Promise.all([
                api.get(`/matches/${id}/score`),
                api.get("/matches"),
              ]);

              if (!active) return;

              setScore(scoreData.data.score);

              const updatedMatch = matchesData.data.matches.find(
                (item) => item.matchId === id,
              );

              if (updatedMatch) setMatch(updatedMatch);
            } catch (error) {
              console.error("Innings refresh error:", error);
            }
          } else {
            setScore((previous) => {
              if (!previous || previous.innings !== ball.innings) {
                return previous;
              }

              const legalBalls = previous.legalBalls + (ball.isLegal ? 1 : 0);

              return {
                ...previous,
                runs: previous.runs + ball.runs,
                wickets: previous.wickets + (ball.wicket ? 1 : 0),
                legalBalls,
                overs: `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`,
              };
            });
          }
        };
      } catch (error) {
        console.error("Match loading error:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMatch();

    return () => {
      active = false;
      if (socket) socket.close();
    };
  }, [id]);

  if (loading) return <p className="p-10">Loading match...</p>;
  if (!match) return <p className="p-10">Match not found.</p>;

  const battingTeamName =
    match.battingTeam === match.teamA.shortName
      ? match.teamA.name
      : match.battingTeam === match.teamB.shortName
        ? match.teamB.name
        : match.battingTeam;

  const bowlingTeamName =
    match.bowlingTeam === match.teamA.shortName
      ? match.teamA.name
      : match.bowlingTeam === match.teamB.shortName
        ? match.teamB.name
        : match.bowlingTeam;

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-5 py-8">
        <section className="bg-slate-900 border border-slate-700 rounded-2xl p-8">
          <p className="text-green-400 font-bold mb-5">
            {match.format} | {match.venue}
          </p>

          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">{match.teamA.name}</h2>
            <span className="text-slate-500 font-bold">VS</span>
            <h2 className="text-xl font-bold">{match.teamB.name}</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="bg-slate-800 rounded-xl p-4 text-center">
              <p className="text-slate-400 text-sm">Batting</p>
              <p className="text-green-400 font-bold text-lg mt-1">
                {battingTeamName}
              </p>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 text-center">
              <p className="text-slate-400 text-sm">Bowling</p>
              <p className="font-bold text-lg mt-1">{bowlingTeamName}</p>
            </div>
          </div>

          <div className="text-center mt-8">
            <h1 className="text-5xl font-extrabold text-green-400">
              {score?.runs ?? 0}/{score?.wickets ?? 0}
            </h1>

            <p className="text-slate-400 mt-2">
              Overs: {score?.overs ?? "0.0"} | Innings: {score?.innings ?? 1}
            </p>

            <p className="text-green-400 text-sm mt-2">● LIVE UPDATES</p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <Prediction
            innings={score?.innings ?? 1}
            legalBalls={score?.legalBalls ?? 0}
          />
          <Leaderboard />
          <Chat />
          <AskMatch />
        </div>

        <section className="mt-8">
          <h2 className="text-2xl font-bold mb-5">Ball-by-ball Commentary</h2>

          <div className="space-y-3">
            {[...balls].reverse().map((ball) => (
              <div
                key={ball.seq}
                className="bg-slate-900 border border-slate-700 rounded-xl p-4"
              >
                <div className="flex justify-between">
                  <span className="text-green-400 font-bold">
                    {ball.over}.{ball.deliveryNumber}
                  </span>

                  <span className="font-bold">
                    {ball.wicket ? "WICKET" : `${ball.runs} RUNS`}
                  </span>
                </div>

                <p className="text-slate-300 mt-2">{ball.commentary}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

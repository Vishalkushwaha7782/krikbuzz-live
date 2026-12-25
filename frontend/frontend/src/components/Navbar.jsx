import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700 px-6 py-4 flex justify-between items-center">
      <Link to="/" className="text-2xl font-extrabold text-green-400">
        KRIKBUZZ LIVE
      </Link>

      <div className="flex items-center gap-4">
        {user && (
          <>
            <span className="text-slate-300 text-sm hidden sm:block">
              {user.name}
            </span>

            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-sm font-semibold"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

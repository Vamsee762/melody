import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosClient"; // named export also available

export default function Playlists() {
  const [lists, setLists] = useState([]);

  useEffect(() => {
    api.get("/api/playlists")
      .then(res => setLists(res.data || []))
      .catch(console.error);
  }, []);

  return (
    <div className="text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Playlists</h1>

      {lists.length === 0 ? (
        <p className="text-slate-400">No playlists yet.</p>
      ) : (
        <div className="grid gap-6">
          {lists.map(pl => (
            <div key={pl.id} className="bg-slate-800/60 rounded-lg p-4 border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-semibold">{pl.name}</h2>
                <Link
                  to={`/playlist/${pl.id}`}
                  className="text-sm px-3 py-1 rounded bg-sky-500 hover:bg-sky-600 text-black"
                >
                  Open
                </Link>
              </div>
              <p className="text-slate-400 text-sm">
                {Array.isArray(pl.songs) ? pl.songs.length : 0} songs
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import SongCard from "../components/SongCard";
import api from "../api/axiosClient"; // default export

export default function Playlist() {
  const { id } = useParams();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // If someone hits /playlist without an id, send them to the list
  if (!id) return <Navigate to="/playlists" replace />;

  useEffect(() => {
    let alive = true;

    (async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const { data } = await api.get(`/api/playlists/${id}`);
        if (!alive) return;
        setPlaylist(data);
      } catch (err) {
        if (!alive) return;
        setNotFound(err?.response?.status === 404);
        setPlaylist(null);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">Playlist</h2>
        <p className="text-slate-400">Loading…</p>
      </div>
    );
  }

  if (notFound || !playlist) {
    return (
      <div className="p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">Playlist</h2>
        <p className="text-slate-400">Playlist not found.</p>
      </div>
    );
  }

  const songs = Array.isArray(playlist.songs) ? playlist.songs : [];

  return (
    <div className="p-6 text-white">
      <h2 className="text-2xl font-bold mb-4">{playlist.name}</h2>

      {songs.length === 0 ? (
        <p className="text-slate-400">No songs in this playlist yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {songs.map((song, i) => (
            <SongCard
              key={song.id || i}
              song={song}
              allSongs={songs}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}

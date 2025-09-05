import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import SongCard from "../components/SongCard";
import Navbar from "../components/Navbar";

const FALLBACK = "https://placehold.co/64x64/0b1220/77c9ff?text=%F0%9F%8E%B5";

export default function Library() {
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const loadPlaylists = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/playlists");
      setPlaylists(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching playlists:", err);
      setPlaylists([]);
    }
  };

  useEffect(() => {
    loadPlaylists();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const name = newPlaylistName.trim();
    if (!name) return;
    try {
      await axios.post("http://localhost:5000/api/playlists", {
        name,
        songs: [],
      });
      setNewPlaylistName("");
      loadPlaylists();
    } catch (err) {
      console.error("Error creating playlist:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/playlists/${id}`);
      loadPlaylists();
    } catch (err) {
      console.error("Error deleting playlist:", err);
    }
  };

  // derive a thumbnail per playlist (first song cover or fallback)
  const listsWithThumb = useMemo(() => {
    return playlists.map((pl) => {
      const firstSong = Array.isArray(pl.songs) && pl.songs.length > 0 ? pl.songs[0] : null;
      const cover = firstSong?.cover || FALLBACK;
      return { ...pl, _thumb: cover };
    });
  }, [playlists]);

  return (
    <div className="page-fade text-white">
      <Navbar title="Your Library" />

      <div className="p-6">
        {/* Create new playlist */}
        <form onSubmit={handleCreate} className="flex gap-3 mb-6">
          <input
            type="text"
            placeholder="New playlist name"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            className="px-3 py-2 rounded bg-slate-800 text-white flex-1 outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-sky-500 hover:bg-sky-600 rounded text-black font-semibold"
          >
            Create
          </button>
        </form>

        {/* List playlists */}
        {listsWithThumb.length === 0 ? (
          <p className="text-gray-400">No playlists found. Create one above!</p>
        ) : (
          listsWithThumb.map((pl) => (
            <div key={pl.id} className="mb-10">
              <div className="flex items-center justify-between mb-3">
                <Link to={`/playlist/${pl.id}`} className="flex items-center gap-3 group">
                  <img
                    src={pl._thumb || FALLBACK}
                    alt={pl.name}
                    className="w-12 h-12 rounded-md object-cover border border-slate-700"
                    onError={(e) => (e.currentTarget.src = FALLBACK)}
                    draggable={false}
                  />
                  <div>
                    <div className="text-xl font-semibold group-hover:underline">
                      {pl.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      {Array.isArray(pl.songs) ? pl.songs.length : 0} songs
                    </div>
                  </div>
                </Link>

                <button
                  onClick={() => handleDelete(pl.id)}
                  className="text-sm px-3 py-1 rounded bg-red-500 hover:bg-red-600 text-white"
                >
                  Delete
                </button>
              </div>

              {pl.songs?.length === 0 ? (
                <p className="text-gray-400">No songs in this playlist.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {pl.songs.map((song, i) => (
                    <SongCard
                      key={song.id || i}
                      song={song}
                      allSongs={pl.songs}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

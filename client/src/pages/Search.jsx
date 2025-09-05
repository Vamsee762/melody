import { useState, useEffect } from "react";
import axios from "axios";
import SongCard from "../components/SongCard";
import Navbar from "../components/Navbar";

export default function Search() {
  const [query, setQuery] = useState("");
  const [allSongs, setAllSongs] = useState([]);

  // Fetch all songs once
  useEffect(() => {
    axios.get("http://localhost:5000/api/songs")
      .then((res) => setAllSongs(res.data))
      .catch((err) => console.error("Error fetching songs:", err));
  }, []);

  const results = allSongs.filter(
    (song) =>
      song.title.toLowerCase().includes(query.toLowerCase()) ||
      song.artist.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="page-fade text-white">
      <Navbar title="Search" />

      {/* Sticky search bar */}
      <div className="sticky top-0 z-10 bg-slate-900 p-6">
        <input
          type="text"
          placeholder="Search for songs, artists..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full p-2 rounded bg-slate-800 text-white outline-none"
        />
      </div>

      {/* Results */}
      <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {results.map((song, i) => (
          <SongCard key={i} song={song} allSongs={results} index={i} />
        ))}
      </div>

      {results.length === 0 && (
        <p className="text-gray-400 p-6">No results found.</p>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import axios from "axios";
import SongCard from "../components/SongCard";
import Navbar from "../components/Navbar";

export default function Home() {
  const [songs, setSongs] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/songs")
      .then((res) => setSongs(res.data))
      .catch((err) => console.error("Error fetching songs:", err));
  }, []);

  return (
    <div className="page-fade text-white">
      <Navbar title="Home" />
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4 text-sky-400">
          Recommended for You
        </h2>
        {songs.length === 0 ? (
          <p className="text-gray-400">Loading songs...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {songs.map((song, i) => (
              <SongCard key={i} song={song} allSongs={songs} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

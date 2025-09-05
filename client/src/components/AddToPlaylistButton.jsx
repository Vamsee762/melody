import { useEffect, useRef, useState } from "react";
import api from "../api/axiosClient"; // baseURL http://localhost:5000

export default function AddToPlaylistButton({ songId }) {
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState([]);
  const boxRef = useRef(null);

  // close on outside click
  useEffect(() => {
    const onDoc = (e) => {
      if (!boxRef.current || boxRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // load playlists when menu opens
  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const { data } = await api.get("/api/playlists");
        setLists(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Load playlists failed:", e);
        setLists([]);
      }
    })();
  }, [open]);

  // helper: coerce value to a numeric ID if possible, otherwise keep as string
  const asId = (val) => {
    const raw =
      typeof val === "object" && val !== null
        ? val.id ?? val._id
        : val;
    const n = Number(raw);
    return Number.isNaN(n) ? raw : n;
  };

  const handleAdd = async (pl) => {
    try {
      // existing playlist can have full song objects — normalize to IDs
      const existingIds = (pl.songs || []).map(asId);
      const incomingId = asId(songId);

      // dedupe
      const nextIds = Array.from(new Set([...existingIds, incomingId]));

      await api.put(`/api/playlists/${pl.id}`, {
        name: pl.name,
        songs: nextIds, // <<< always IDs here
      });

      // optional: close + optimistic UI update
      setOpen(false);
      setLists((prev) =>
        prev.map((p) =>
          p.id === pl.id ? { ...p, songs: nextIds } : p
        )
      );
    } catch (e) {
      console.error("Add to playlist failed:", e);
    }
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="px-3 py-1 text-sm rounded bg-slate-700 hover:bg-slate-600"
      >
        + Playlist
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-48 rounded-lg bg-slate-800 border border-slate-700
                     shadow-xl z-50 max-h-64 overflow-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {lists.length === 0 ? (
            <div className="px-3 py-2 text-slate-400 text-sm">No playlists</div>
          ) : (
            lists.map((pl) => (
              <button
                key={pl.id}
                onClick={() => handleAdd(pl)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-slate-700"
                title={pl.name}
              >
                {pl.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

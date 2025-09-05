import { useEffect, useMemo, useRef, useState } from "react";
import { usePlayerStore } from "../store/playerStore";
import AddToPlaylistButton from "./AddToPlaylistButton";

const FALLBACK =
  "https://placehold.co/600x600/0b1220/77c9ff?text=%F0%9F%8E%B5";

// simple in-memory cache so we don’t call iTunes repeatedly
const coverCache = new Map();

async function fetchItunesCover(title, artist) {
  try {
    if (!title || !artist) return FALLBACK;

    const key = `${artist} ${title}`.toLowerCase();
    if (coverCache.has(key)) return coverCache.get(key);

    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
      `${artist} ${title}`
    )}&entity=song&limit=1`;

    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) {
      coverCache.set(key, FALLBACK);
      return FALLBACK;
    }

    const data = await res.json().catch(() => null);
    const fromItunes =
      data?.results?.[0]?.artworkUrl100?.replace("100x100", "600x600") ||
      FALLBACK;

    coverCache.set(key, fromItunes);
    return fromItunes;
  } catch {
    return FALLBACK;
  }
}

export default function SongCard({ song, allSongs = [], index = 0 }) {
  const setQueue = usePlayerStore((s) => s.setQueue);

  // normalize fields
  const s = useMemo(() => {
    if (!song) return null;
    return {
      id: song._id || song.id,
      title: song.title || "Unknown",
      artist: song.artist || "Unknown",
      url: song.url,
      cover: song.cover, // try server/seed cover first
    };
  }, [song]);

  const [imgSrc, setImgSrc] = useState(s?.cover || FALLBACK);
  const triedItunes = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    setImgSrc(s?.cover || FALLBACK);
    triedItunes.current = false;

    // proactively fetch from iTunes if we have no cover
    (async () => {
      if (!s?.cover && s?.title && s?.artist) {
        const best = await fetchItunesCover(s.title, s.artist);
        if (mounted.current) setImgSrc(best || FALLBACK);
      }
    })();

    return () => {
      mounted.current = false;
    };
  }, [s?.cover, s?.title, s?.artist]);

  if (!s) return null;

  const handlePlay = () => {
    const queue = (allSongs.length ? allSongs : [s]).map((x, idx) => ({
      id: x._id || x.id,
      title: x.title || "Unknown",
      artist: x.artist || "Unknown",
      url: x.url,
      // 👇 Fix: use the resolved cover (imgSrc) for the clicked song
      cover: idx === index ? imgSrc : x.cover || FALLBACK,
    }));
    setQueue(queue, index);
  };

  const handleImgError = async () => {
    // first failure -> try iTunes; second failure -> fallback
    if (!triedItunes.current && s?.title && s?.artist) {
      triedItunes.current = true;
      const best = await fetchItunesCover(s.title, s.artist);
      if (mounted.current) setImgSrc(best || FALLBACK);
      return;
    }
    setImgSrc(FALLBACK);
  };

  return (
    <div
      onClick={handlePlay}
      className="bg-slate-800/90 text-white p-4 rounded-xl cursor-pointer hover:bg-slate-700 hover:shadow-lg transition-all duration-300 ease-in-out group select-none"
      role="button"
      aria-label={`Play ${s.title}`}
    >
      {/* Cover */}
      <div className="relative w-full aspect-square rounded-lg mb-3 overflow-hidden bg-slate-900">
        <img
          src={imgSrc || FALLBACK}
          alt={s.title}
          loading="lazy"
          onError={handleImgError}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          draggable={false}
        />
        <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition-colors duration-300" />
      </div>

      {/* Info + actions */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold truncate">{s.title}</h3>
          <p className="text-sm text-gray-400 truncate">{s.artist}</p>
        </div>

        <div
          className="flex items-center gap-2 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <AddToPlaylistButton songId={s.id} />
        </div>
      </div>
    </div>
  );
}

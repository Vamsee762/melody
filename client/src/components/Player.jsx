import { usePlayerStore } from "../store/playerStore";
import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Shuffle,
  Repeat,
} from "lucide-react";

export default function Player() {
  const { currentSong, isPlaying, togglePlay, nextSong, prevSong } =
    usePlayerStore();
  const audioRef = useRef();
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  // Sync play/pause
  useEffect(() => {
    if (currentSong) {
      if (isPlaying) audioRef.current.play();
      else audioRef.current.pause();
    }
  }, [isPlaying, currentSong]);

  // Update progress
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      setProgress((audio.currentTime / audio.duration) * 100 || 0);
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
    };
    audio.addEventListener("timeupdate", updateProgress);

    return () => audio.removeEventListener("timeupdate", updateProgress);
  }, [currentSong]);

  if (!currentSong) return null;

  const handleSeek = (e) => {
    const audio = audioRef.current;
    const newTime = (e.target.value / 100) * audio.duration;
    audio.currentTime = newTime;
    setProgress(e.target.value);
  };

  const handleVolume = (e) => {
    const newVolume = e.target.value;
    audioRef.current.volume = newVolume;
    setVolume(newVolume);
  };

  const formatTime = (time) => {
    if (!time || isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  return (
    <div className="sticky bottom-0 left-0 w-full h-20 bg-slate-950 border-t border-slate-800 text-white px-4 py-2 flex items-center justify-between text-sm z-40">
      {/* Song Info */}
      <div className="flex items-center gap-3 min-w-[160px]">
        <img
          src={currentSong.cover}
          alt={currentSong.title}
          className="w-12 h-12 rounded-md shadow-md object-cover"
        />
        <div className="truncate">
          <p className="font-semibold truncate">{currentSong.title}</p>
          <p className="text-xs text-gray-400 truncate">{currentSong.artist}</p>
        </div>
      </div>

      {/* Controls + Progress */}
      <div className="flex flex-col items-center w-full max-w-xl">
        {/* Controls */}
        <div className="flex gap-4 items-center mb-1">
          <button
            onClick={() => setShuffle(!shuffle)}
            className={shuffle ? "text-sky-400" : "hover:text-sky-400"}
          >
            <Shuffle size={16} />
          </button>
          <button onClick={prevSong} className="hover:text-sky-400 transition">
            <SkipBack size={18} />
          </button>
          <button
            onClick={togglePlay}
            className="bg-sky-400 hover:bg-sky-500 text-black rounded-full p-2 transition"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button onClick={nextSong} className="hover:text-sky-400 transition">
            <SkipForward size={18} />
          </button>
          <button
            onClick={() => setRepeat(!repeat)}
            className={repeat ? "text-sky-400" : "hover:text-sky-400"}
          >
            <Repeat size={16} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-2 w-full">
          <span className="text-[10px]">{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            className="w-full accent-sky-400 cursor-pointer h-1"
          />
          <span className="text-[10px]">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2 min-w-[120px] justify-end">
        <Volume2 size={16} />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolume}
          className="w-20 accent-violet-400 cursor-pointer h-1"
        />
      </div>

      <audio
        ref={audioRef}
        src={currentSong.url}
        onEnded={nextSong}
        loop={repeat}
      />
    </div>
  );
}

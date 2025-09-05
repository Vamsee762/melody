import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Player from "./components/Player";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Library from "./pages/Library";
import Playlist from "./pages/Playlist";
import Playlists from "./pages/Playlists";

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-slate-900">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Make the scrolling area leave room for the fixed player */}
          <div className="flex-1 overflow-y-auto pb-24 md:pb-28">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/library" element={<Library />} />
              <Route path="/playlists" element={<Playlists />} />
              <Route path="/playlist" element={<Playlist />} />
              <Route path="/playlist/:id" element={<Playlist />} />
            </Routes>
          </div>

          <Player />
        </div>
      </div>
    </Router>
  );
}

export default App;

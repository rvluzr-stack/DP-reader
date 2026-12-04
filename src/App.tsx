import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ScenePlayerView } from './components/ScenePlayerView';
import { CardGallery } from './components/CardGallery';

export function App() {
  return (
    <HashRouter>
      <div className="flex min-h-screen flex-col bg-[#0b0d13] text-[#e7eaf3]">
        <Navbar />
        <Routes>
          <Route path="/" element={<ScenePlayerView />} />
          <Route path="/gallery" element={<CardGallery />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </HashRouter>
  );
}

export default App;

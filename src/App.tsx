import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { GeneralMenu } from './components/GeneralMenu';
import { ScenePlayerView } from './components/ScenePlayerView';
import { CardGallery } from './components/CardGallery';

function AppShell() {
  const location = useLocation();
  const isGeneralMenu = location.pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0d13] text-[#e7eaf3]">
      {!isGeneralMenu && <Navbar />}
      <Routes>
        <Route path="/" element={<GeneralMenu />} />
        <Route path="/player" element={<ScenePlayerView />} />
        <Route path="/gallery" element={<CardGallery />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}

export default App;

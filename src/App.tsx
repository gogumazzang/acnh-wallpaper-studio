import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from './state/AppState';
import { Avatars } from './screens/Avatars';
import { Composition } from './screens/Composition';
import { Home } from './screens/Home';
import { Library } from './screens/Library';
import { PhotoToPainting } from './screens/PhotoToPainting';
import { PromptPreview } from './screens/PromptPreview';
import { Scene } from './screens/Scene';
import { Villagers } from './screens/Villagers';
import { WebtoonMaker } from './screens/WebtoonMaker';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/avatars" element={<Avatars />} />
      <Route path="/create" element={<Navigate to="/create/villagers" replace />} />
      <Route path="/create/villagers" element={<Villagers />} />
      <Route path="/create/scene" element={<Scene />} />
      <Route path="/create/composition" element={<Composition />} />
      <Route path="/create/prompt" element={<PromptPreview />} />
      <Route path="/painting" element={<PhotoToPainting />} />
      <Route path="/webtoon" element={<WebtoonMaker />} />
      <Route path="/library" element={<Library />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <AppStateProvider>
      <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppRoutes />
      </HashRouter>
    </AppStateProvider>
  );
}

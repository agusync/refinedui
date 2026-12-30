import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './components/shell/ThemeContext';
import { AppShell } from './components/shell/AppShell';
import { IntroductionPage } from './pages/IntroductionPage';
import { ComponentsGalleryPage } from './pages/ComponentsGalleryPage';
import { SuggestionCardsPage } from './pages/SuggestionCardsPage';
import { AiPromptComposerPage } from './pages/AiPromptComposerPage';
import { ComponentDetailPage } from './pages/ComponentDetailPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/components" replace />} />
            <Route path="/docs" element={<Navigate to="/docs/introduction" replace />} />
            <Route path="/docs/introduction" element={<IntroductionPage />} />
            <Route path="/components" element={<ComponentsGalleryPage />} />
            <Route path="/components/ai-suggestion-cards" element={<SuggestionCardsPage />} />
            <Route path="/components/ai-prompt-composer-1" element={<AiPromptComposerPage />} />
            <Route path="/components/:slug" element={<ComponentDetailPage />} />
            <Route path="*" element={<PlaceholderPage />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

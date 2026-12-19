import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary.js';
import { LandingPage } from '../routes/landing/LandingPage.js';
import { LoginPage } from '../routes/login/LoginPage.js';
import { BaseListPage } from '../routes/base/BaseListPage.js';
import { BaseEditorPage } from '../routes/base/BaseEditorPage.js';
import { BaseReviewPage } from '../routes/base/BaseReviewPage.js';
import { TvPage } from '../routes/tv/TvPage.js';
import { PlayPage } from '../routes/play/PlayPage.js';
import { KeepsakePage } from '../routes/keepsake/KeepsakePage.js';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/base" element={<BaseListPage />} />
          <Route path="/base/new" element={<BaseEditorPage />} />
          <Route path="/base/edit" element={<BaseEditorPage />} />
          <Route path="/base/review" element={<BaseReviewPage />} />
          <Route path="/tv" element={<TvPage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/keepsake" element={<KeepsakePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

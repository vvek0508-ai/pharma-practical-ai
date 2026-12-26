import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AppStateProvider } from './context/AppStateContext';
import { AiTutorPage } from './pages/AiTutorPage';
import { CalculationLabPage } from './pages/CalculationLabPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExperimentDetailPage } from './pages/ExperimentDetailPage';
import { MyPdfStudyPage } from './pages/MyPdfStudyPage';
import { PracticalLibraryPage } from './pages/PracticalLibraryPage';
import { ProgressPage } from './pages/ProgressPage';
import { VivaSimulatorPage } from './pages/VivaSimulatorPage';

export const App: React.FC = () => {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/practicals" element={<PracticalLibraryPage />} />
            <Route path="/practicals/:id" element={<ExperimentDetailPage />} />
            <Route path="/tutor" element={<AiTutorPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/viva" element={<VivaSimulatorPage />} />
            <Route path="/calculations" element={<CalculationLabPage />} />
            <Route path="/pdf-study" element={<MyPdfStudyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AppStateProvider>
  );
};

export default App;

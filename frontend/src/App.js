import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import UploadPage from "./pages/UploadPage";
import HistoryPage from "./pages/HystoryPage";

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/upload" replace />} /> {/* à voir à la fin pour une vrai homepage*/}
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/history" element={<HistoryPage />} /> 
          <Route path="*" element={<Navigate to="/upload" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;

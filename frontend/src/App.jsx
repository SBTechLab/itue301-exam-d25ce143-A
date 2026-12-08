import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";
import ProfilePage from "./pages/ProfilePage";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

export default function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("sp_theme") !== "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );
    localStorage.setItem("sp_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage
                    darkMode={darkMode}
                    onToggleDarkMode={toggleDarkMode}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute requiredRole="agent">
                  <Suspense fallback={<div className="loading-text">Loading agent tools…</div>}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

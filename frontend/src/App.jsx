import { Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Navbar from './components/layout/Navbar'
import LandingPage from './pages/LandingPage'
import UploadPage from './pages/UploadPage'
import DashboardPage from './pages/DashboardPage'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <AppProvider>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/"               element={<LandingPage />} />
            <Route path="/upload"         element={<UploadPage />} />
            <Route path="/dashboard/:id"  element={<DashboardPage />} />
            <Route path="*"              element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </AppProvider>
  )
}

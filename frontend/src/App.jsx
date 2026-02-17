import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Paths from './pages/Paths'
import PathDetail from './pages/PathDetail'
import Progress from './pages/Progress'
import Trainees from './pages/Trainees'
import TraineeDetail from './pages/TraineeDetail'
import RiskFlags from './pages/RiskFlags'
import Projects from './pages/Projects'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>
  if (!user) return <Navigate to="/login" />
  return <Layout>{children}</Layout>
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/paths" element={<ProtectedRoute><Paths /></ProtectedRoute>} />
      <Route path="/paths/:pathId" element={<ProtectedRoute><PathDetail /></ProtectedRoute>} />
      <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
      <Route path="/trainees" element={<ProtectedRoute><Trainees /></ProtectedRoute>} />
      <Route path="/trainees/:userId" element={<ProtectedRoute><TraineeDetail /></ProtectedRoute>} />
      <Route path="/risk" element={<ProtectedRoute><RiskFlags /></ProtectedRoute>} />
      <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

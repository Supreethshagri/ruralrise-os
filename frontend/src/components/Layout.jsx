import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = {
  trainee: [
    { path: '/', label: 'Dashboard' },
    { path: '/paths', label: 'My Paths' },
    { path: '/progress', label: 'Progress' },
  ],
  trainer: [
    { path: '/', label: 'Dashboard' },
    { path: '/trainees', label: 'Trainees' },
    { path: '/risk', label: 'Risk Flags' },
  ],
  ops_manager: [
    { path: '/', label: 'Dashboard' },
    { path: '/projects', label: 'Projects' },
    { path: '/trainees', label: 'Trainees' },
    { path: '/risk', label: 'Risk Flags' },
  ],
}

export default function Layout({ children }) {
  const { profile, signOut } = useAuth()
  const location = useLocation()
  const role = profile?.role || 'trainee'
  const items = NAV_ITEMS[role] || NAV_ITEMS.trainee

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-700 text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold">RuralRise OS</h1>
            <span className="text-green-200 text-sm hidden sm:block">
              {profile?.full_name} ({role.replace('_', ' ')})
            </span>
          </div>
          <button
            onClick={signOut}
            className="text-sm bg-green-800 hover:bg-green-900 px-3 py-1 rounded"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Nav */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                location.pathname === item.path
                  ? 'border-green-600 text-green-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}

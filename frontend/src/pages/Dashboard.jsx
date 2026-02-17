import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import { Link } from 'react-router-dom'

function StatCard({ label, value, color = 'green' }) {
  const colors = {
    green: 'bg-green-50 text-green-800 border-green-200',
    blue: 'bg-blue-50 text-blue-800 border-blue-200',
    yellow: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    red: 'bg-red-50 text-red-800 border-red-200',
  }
  return (
    <div className={`rounded-lg border p-4 ${colors[color]}`}>
      <p className="text-sm opacity-75">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  )
}

function TraineeDashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/progress/me').then(setData).catch(console.error)
  }, [])

  if (!data) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">My Dashboard</h2>

      {/* Active Paths */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-3">Active Onboarding Paths</h3>
        {data.paths?.length === 0 && (
          <p className="text-gray-400 text-sm">No active paths yet.</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {data.paths?.map((path) => (
            <Link
              key={path.id}
              to={`/paths/${path.id}`}
              className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
            >
              <p className="font-medium text-gray-800">
                {path.projects?.name || 'Project'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {path.projects?.client_name}
              </p>
              <div className="mt-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>Progress</span>
                  <span>{path.completed_modules}/{path.total_modules} modules</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${path.readiness_score || 0}%` }}
                  />
                </div>
                <p className="text-right text-xs text-gray-500 mt-1">
                  {path.readiness_score || 0}% ready
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Assessments */}
      {data.recent_assessments?.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Recent Assessments</h3>
          <div className="bg-white rounded-lg border divide-y">
            {data.recent_assessments.map((a, i) => (
              <div key={i} className="p-3 flex justify-between items-center">
                <span className="text-sm text-gray-600">{a.assessment_type}</span>
                <span className={`text-sm font-medium ${
                  (a.overall_score || 0) >= 70 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {a.overall_score || 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function TrainerDashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/dashboard/trainer').then(setData).catch(console.error)
  }, [])

  if (!data) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Trainer Dashboard</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <StatCard label="Total Trainees" value={data.total_trainees} />
        <StatCard
          label="Open Risk Flags"
          value={data.open_risk_flags?.length || 0}
          color={data.open_risk_flags?.length > 0 ? 'red' : 'green'}
        />
      </div>

      {/* Trainee Progress */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-3">Trainee Progress</h3>
        <div className="bg-white rounded-lg border divide-y">
          {data.trainee_progress?.map((p, i) => (
            <div key={i} className="p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{p.projects?.name}</p>
                <p className="text-xs text-gray-500">
                  {p.completed_modules}/{p.total_modules} modules
                </p>
              </div>
              <div className="text-right">
                <span className={`text-sm font-medium px-2 py-1 rounded ${
                  p.status === 'completed' ? 'bg-green-100 text-green-700' :
                  p.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {p.readiness_score || 0}%
                </span>
              </div>
            </div>
          ))}
          {data.trainee_progress?.length === 0 && (
            <p className="p-3 text-sm text-gray-400">No active trainees.</p>
          )}
        </div>
      </div>

      {/* Risk Flags */}
      {data.open_risk_flags?.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Open Risk Flags</h3>
          <div className="bg-white rounded-lg border divide-y">
            {data.open_risk_flags.map((flag) => (
              <Link
                key={flag.id}
                to="/risk"
                className="p-3 flex items-center justify-between hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-medium">{flag.risk_type}</p>
                  <p className="text-xs text-gray-500">{flag.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded font-medium ${
                  flag.risk_level === 'critical' ? 'bg-red-100 text-red-700' :
                  flag.risk_level === 'high' ? 'bg-orange-100 text-orange-700' :
                  flag.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {flag.risk_level}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function OpsDashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/dashboard/ops').then(setData).catch(console.error)
  }, [])

  if (!data) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Operations Dashboard</h2>

      {/* Projects overview */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-3">Projects</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.projects?.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
            >
              <p className="font-medium text-gray-800">{project.name}</p>
              <p className="text-sm text-gray-500">{project.client_name}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-lg font-bold text-gray-800">{project.total_trainees}</p>
                  <p className="text-xs text-gray-500">Trainees</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-green-600">{project.ready_count}</p>
                  <p className="text-xs text-gray-500">Ready</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-blue-600">{project.avg_readiness}%</p>
                  <p className="text-xs text-gray-500">Avg</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Critical flags */}
      {data.critical_flags?.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Critical Risk Flags</h3>
          <div className="bg-white rounded-lg border divide-y">
            {data.critical_flags.map((flag) => (
              <div key={flag.id} className="p-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">
                    {flag.user_profiles?.full_name} - {flag.risk_type}
                  </p>
                  <p className="text-xs text-gray-500">{flag.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded font-medium ${
                  flag.risk_level === 'critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {flag.risk_level}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const { profile } = useAuth()
  const role = profile?.role

  if (role === 'ops_manager') return <OpsDashboard />
  if (role === 'trainer') return <TrainerDashboard />
  return <TraineeDashboard />
}

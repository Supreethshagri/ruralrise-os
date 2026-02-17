import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

export default function Paths() {
  const [paths, setPaths] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/learning/paths/me')
      .then(setPaths)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">My Onboarding Paths</h2>

      {paths.length === 0 && (
        <p className="text-gray-400">No onboarding paths assigned yet.</p>
      )}

      <div className="space-y-4">
        {paths.map((path) => (
          <Link
            key={path.id}
            to={`/paths/${path.id}`}
            className="block bg-white rounded-lg border p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-800">
                  {path.projects?.name || 'Project'}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {path.projects?.client_name} | {path.sops?.title || 'SOP'}
                </p>
              </div>
              <span className={`text-xs px-2 py-1 rounded font-medium ${
                path.status === 'completed' ? 'bg-green-100 text-green-700' :
                path.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                path.status === 'paused' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-600'
              }`}>
                {path.status.replace('_', ' ')}
              </span>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Progress</span>
                <span className="text-gray-700 font-medium">
                  {path.completed_modules}/{path.total_modules} modules
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-green-600 h-2.5 rounded-full transition-all"
                  style={{ width: `${path.readiness_score || 0}%` }}
                />
              </div>
              <p className="text-right text-xs text-gray-500 mt-1">
                {path.readiness_score || 0}% readiness
              </p>
            </div>

            {path.estimated_hours && (
              <p className="text-xs text-gray-400 mt-2">
                Est. {path.estimated_hours}h | Spent {path.actual_hours || 0}h
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}

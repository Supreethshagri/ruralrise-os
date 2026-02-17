import { useState, useEffect } from 'react'
import { api } from '../lib/api'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/projects')
      .then(setProjects)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Projects</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <div key={p.id} className="bg-white rounded-lg border p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">{p.name}</h3>
              <span className={`text-xs px-2 py-1 rounded ${
                p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}>
                {p.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">{p.client_name}</p>
            {p.description && (
              <p className="text-sm text-gray-600 mt-2">{p.description}</p>
            )}
            {p.domain && (
              <p className="text-xs text-gray-400 mt-2">Domain: {p.domain}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              Min readiness: {p.min_readiness_score}%
            </p>
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <p className="text-gray-400">No projects found.</p>
      )}
    </div>
  )
}

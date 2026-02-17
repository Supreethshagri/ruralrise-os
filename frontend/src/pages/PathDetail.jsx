import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'

const STATUS_COLORS = {
  locked: 'bg-gray-100 text-gray-400 border-gray-200',
  available: 'bg-white text-gray-800 border-green-300',
  in_progress: 'bg-blue-50 text-blue-800 border-blue-300',
  completed: 'bg-green-50 text-green-800 border-green-300',
  skipped: 'bg-gray-50 text-gray-500 border-gray-200',
}

const TYPE_ICONS = {
  lesson: '📖',
  practice: '✏️',
  assessment: '📝',
  checkpoint: '🎯',
}

export default function PathDetail() {
  const { pathId } = useParams()
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => {
    loadPath()
  }, [pathId])

  async function loadPath() {
    try {
      const data = await api.get(`/learning/paths/${pathId}`)
      setPath(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleStart(moduleId) {
    setActionLoading(moduleId)
    try {
      await api.post(`/learning/modules/${moduleId}/start`)
      await loadPath()
    } catch (err) {
      console.error(err)
    } finally {
      setActionLoading(null)
    }
  }

  async function handleComplete(moduleId) {
    setActionLoading(moduleId)
    try {
      await api.post(`/learning/modules/${moduleId}/complete`, {})
      await loadPath()
    } catch (err) {
      console.error(err)
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) return <p className="text-gray-500">Loading...</p>
  if (!path) return <p className="text-red-500">Path not found.</p>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">
          {path.projects?.name || 'Onboarding Path'}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {path.projects?.client_name} | Readiness: {path.readiness_score || 0}%
        </p>
        <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
          <div
            className="bg-green-600 h-2 rounded-full transition-all"
            style={{ width: `${path.readiness_score || 0}%` }}
          />
        </div>
      </div>

      {/* Modules list */}
      <div className="space-y-3">
        {path.modules?.map((mod, i) => (
          <div
            key={mod.id}
            className={`rounded-lg border p-4 ${STATUS_COLORS[mod.status]}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <span className="text-lg">{TYPE_ICONS[mod.module_type] || '📄'}</span>
                <div>
                  <p className="font-medium">
                    {i + 1}. {mod.title}
                  </p>
                  {mod.description && (
                    <p className="text-sm opacity-75 mt-1">{mod.description}</p>
                  )}
                  <p className="text-xs opacity-60 mt-1">
                    {mod.module_type} | ~{mod.estimated_minutes} min
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {mod.score != null && (
                  <span className="text-sm font-medium">{mod.score}%</span>
                )}
                <span className={`text-xs px-2 py-1 rounded ${
                  mod.status === 'completed' ? 'bg-green-200 text-green-800' :
                  mod.status === 'in_progress' ? 'bg-blue-200 text-blue-800' :
                  mod.status === 'available' ? 'bg-green-200 text-green-800' :
                  'bg-gray-200 text-gray-500'
                }`}>
                  {mod.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Module content preview */}
            {(mod.status === 'available' || mod.status === 'in_progress') && mod.content && (
              <div className="mt-3 p-3 bg-white rounded border text-sm">
                {mod.content.text && <p>{mod.content.text}</p>}
                {mod.content.instructions && (
                  <p className="text-gray-600">{mod.content.instructions}</p>
                )}
              </div>
            )}

            {/* Action buttons */}
            {mod.status === 'available' && (
              <button
                onClick={() => handleStart(mod.id)}
                disabled={actionLoading === mod.id}
                className="mt-3 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {actionLoading === mod.id ? 'Starting...' : 'Start Module'}
              </button>
            )}
            {mod.status === 'in_progress' && (
              <button
                onClick={() => handleComplete(mod.id)}
                disabled={actionLoading === mod.id}
                className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {actionLoading === mod.id ? 'Completing...' : 'Mark Complete'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

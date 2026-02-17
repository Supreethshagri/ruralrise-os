import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'

export default function TraineeDetail() {
  const { userId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/progress/users/${userId}`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [userId])

  if (loading) return <p className="text-gray-500">Loading...</p>
  if (!data) return <p className="text-red-500">Trainee not found.</p>

  const { profile, paths, assessments } = data

  return (
    <div className="space-y-6">
      {/* Profile header */}
      <div className="bg-white rounded-lg border p-5">
        <h2 className="text-xl font-bold text-gray-800">{profile?.full_name}</h2>
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
          {profile?.district && <span>{profile.district}, {profile.state}</span>}
          {profile?.preferred_language && <span>Language: {profile.preferred_language}</span>}
          {profile?.device_type && <span>Device: {profile.device_type}</span>}
          {profile?.connectivity && <span>Connectivity: {profile.connectivity}</span>}
        </div>
      </div>

      {/* Onboarding paths */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-3">Onboarding Paths</h3>
        <div className="space-y-3">
          {paths?.map((path) => (
            <div key={path.id} className="bg-white rounded-lg border p-4">
              <div className="flex justify-between items-center">
                <p className="font-medium">{path.projects?.name}</p>
                <span className={`text-xs px-2 py-1 rounded font-medium ${
                  path.status === 'completed' ? 'bg-green-100 text-green-700' :
                  path.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {path.status.replace('_', ' ')}
                </span>
              </div>
              <div className="mt-2">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-500">{path.completed_modules}/{path.total_modules} modules</span>
                  <span className="font-medium">{path.readiness_score || 0}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: `${path.readiness_score || 0}%` }} />
                </div>
              </div>
            </div>
          ))}
          {(!paths || paths.length === 0) && (
            <p className="text-gray-400 text-sm">No paths assigned.</p>
          )}
        </div>
      </div>

      {/* Assessment history */}
      {assessments?.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Assessment History</h3>
          <div className="bg-white rounded-lg border divide-y">
            {assessments.map((a) => (
              <div key={a.id} className="p-3 flex justify-between items-center">
                <div>
                  <p className="text-sm capitalize">{a.assessment_type.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(a.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`text-sm font-bold ${
                  (a.overall_score || 0) >= 70 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {a.overall_score != null ? `${a.overall_score}%` : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

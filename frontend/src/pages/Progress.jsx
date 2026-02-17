import { useState, useEffect } from 'react'
import { api } from '../lib/api'

export default function Progress() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/progress/me')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-500">Loading...</p>
  if (!data) return <p className="text-gray-400">No progress data yet.</p>

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">My Progress</h2>

      {/* Path summaries */}
      <div className="grid gap-4 sm:grid-cols-2">
        {data.paths?.map((path) => (
          <div key={path.id} className="bg-white rounded-lg border p-4">
            <p className="font-medium text-gray-800">{path.projects?.name}</p>
            <div className="mt-2 flex items-center gap-4 text-sm">
              <span className="text-gray-500">
                {path.completed_modules}/{path.total_modules} modules
              </span>
              <span className={`font-medium ${
                (path.readiness_score || 0) >= 80 ? 'text-green-600' :
                (path.readiness_score || 0) >= 50 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {path.readiness_score || 0}% ready
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: `${path.readiness_score || 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Recent progress records */}
      {data.recent_progress?.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Recent Activity</h3>
          <div className="bg-white rounded-lg border divide-y">
            {data.recent_progress.map((record) => (
              <div key={record.id} className="p-3 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium">
                    {record.path_modules?.title || 'Module'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {record.path_modules?.module_type} |
                    {record.time_spent_seconds ? ` ${Math.round(record.time_spent_seconds / 60)} min` : ''}
                  </p>
                </div>
                <div className="text-right">
                  {record.score != null && (
                    <span className={`text-sm font-medium ${
                      record.passed ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {record.score}%
                    </span>
                  )}
                  {record.completed_at && (
                    <p className="text-xs text-gray-400">
                      {new Date(record.completed_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assessment history */}
      {data.recent_assessments?.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-700 mb-3">Assessment Scores</h3>
          <div className="bg-white rounded-lg border divide-y">
            {data.recent_assessments.map((a, i) => (
              <div key={i} className="p-3 flex justify-between items-center">
                <span className="text-sm text-gray-600 capitalize">
                  {a.assessment_type.replace('_', ' ')}
                </span>
                <span className={`text-sm font-bold ${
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

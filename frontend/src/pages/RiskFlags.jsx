import { useState, useEffect } from 'react'
import { api } from '../lib/api'

export default function RiskFlags() {
  const [flags, setFlags] = useState([])
  const [statusFilter, setStatusFilter] = useState('open')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFlags()
  }, [statusFilter])

  async function loadFlags() {
    setLoading(true)
    try {
      const data = await api.get(`/risk/flags?status=${statusFilter}`)
      setFlags(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleResolve(flagId) {
    const notes = prompt('Resolution notes:')
    if (!notes) return
    try {
      await api.put(`/risk/flags/${flagId}/resolve`, { notes })
      loadFlags()
    } catch (err) {
      console.error(err)
    }
  }

  async function handleDismiss(flagId) {
    const notes = prompt('Reason for dismissing:')
    if (!notes) return
    try {
      await api.put(`/risk/flags/${flagId}/dismiss`, { notes })
      loadFlags()
    } catch (err) {
      console.error(err)
    }
  }

  const levelColors = {
    critical: 'bg-red-100 text-red-700',
    high: 'bg-orange-100 text-orange-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-gray-100 text-gray-600',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Risk Flags</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border rounded-lg px-3 py-2"
        >
          <option value="open">Open</option>
          <option value="reviewing">Reviewing</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : flags.length === 0 ? (
        <p className="text-gray-400">No {statusFilter} risk flags.</p>
      ) : (
        <div className="space-y-3">
          {flags.map((flag) => (
            <div key={flag.id} className="bg-white rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded font-medium ${levelColors[flag.risk_level]}`}>
                      {flag.risk_level}
                    </span>
                    <span className="text-sm font-medium text-gray-800">
                      {flag.risk_type.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {flag.user_profiles?.full_name || 'Unknown trainee'}
                  </p>
                  {flag.description && (
                    <p className="text-sm text-gray-600 mt-2">{flag.description}</p>
                  )}
                  {flag.ai_recommendation && (
                    <p className="text-sm text-blue-600 mt-1">
                      Recommendation: {flag.ai_recommendation}
                    </p>
                  )}
                </div>
              </div>

              {flag.status === 'open' && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleResolve(flag.id)}
                    className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                  >
                    Resolve
                  </button>
                  <button
                    onClick={() => handleDismiss(flag.id)}
                    className="text-sm bg-gray-200 text-gray-700 px-3 py-1 rounded hover:bg-gray-300"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {flag.reviewer_notes && (
                <p className="text-xs text-gray-400 mt-2">
                  Notes: {flag.reviewer_notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

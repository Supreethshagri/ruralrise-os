import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

export default function Trainees() {
  const [trainees, setTrainees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/users?role=trainee')
      .then(setTrainees)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-500">Loading...</p>

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Trainees</h2>

      <div className="bg-white rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left p-3 font-medium text-gray-600">Name</th>
              <th className="text-left p-3 font-medium text-gray-600 hidden sm:table-cell">District</th>
              <th className="text-left p-3 font-medium text-gray-600 hidden sm:table-cell">Language</th>
              <th className="text-left p-3 font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {trainees.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="p-3">
                  <Link to={`/trainees/${t.id}`} className="text-green-700 hover:underline font-medium">
                    {t.full_name}
                  </Link>
                </td>
                <td className="p-3 text-gray-500 hidden sm:table-cell">{t.district || '-'}</td>
                <td className="p-3 text-gray-500 hidden sm:table-cell">{t.preferred_language}</td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-1 rounded ${
                    t.profile_completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {t.profile_completed ? 'Active' : 'Incomplete'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {trainees.length === 0 && (
          <p className="p-6 text-center text-gray-400">No trainees found.</p>
        )}
      </div>
    </div>
  )
}

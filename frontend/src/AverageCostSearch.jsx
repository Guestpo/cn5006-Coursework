import { useState } from 'react'
import axios from 'axios'

const API_BASE = 'https://zany-yodel-77jvx44xr5wv2wrxx-5000.app.github.dev/'

const DEPARTMENTS = [
  'Cardiology', 'Dermatology', 'Emergency Medicine', 'ENT',
  'Gastroenterology', 'General Surgery', 'Maternity', 'Nephrology',
  'Neurology', 'Oncology', 'Ophthalmology', 'Orthopedics',
  'Pediatrics', 'Respiratory Medicine', 'Urology'
]

const formatDate = (value) => {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString('en-GB')
}

function AverageCostSearch() {
  const [department, setDepartment] = useState('')
  const [threshold, setThreshold] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSearch = async (event) => {
    event.preventDefault()
    setError('')
    setResult(null)

    if (!department) {
      setError('Please select a department')
      return
    }
    const thresholdValue = Number(threshold)
    if (threshold === '' || Number.isNaN(thresholdValue) || thresholdValue < 0) {
      setError('Please enter a threshold of 0 or more')
      return
    }

    setLoading(true)
    try {
      const response = await axios.get(API_BASE + 'searchbyavgcost', {
        params: { department, threshold: thresholdValue }
      })
      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to search patients')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: '10px auto', textAlign: 'left', padding: '0 12px' }}>
      <h3>Department Average Treatment Cost Search</h3>
      <p>
        Shows all patients in a department if the department's average
        treatment cost is greater than the threshold entered.
      </p>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 16 }}>
        <div>
          <label htmlFor="department" style={{ display: 'block', fontWeight: 600 }}>Department:</label>
          <select
            id="department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
            style={{ padding: 6, minWidth: 220 }}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="threshold" style={{ display: 'block', fontWeight: 600 }}>
            Minimum Average Treatment Cost (£):
          </label>
          <input
            id="threshold"
            type="number"
            min="0"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            required
            style={{ padding: 6, width: 200 }}
          />
        </div>

        <button type="submit" disabled={loading} style={{ padding: '8px 16px' }}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}

      {result && (
        <div>
          <p>
            <strong>{result.department}</strong> — {result.PatientCount}{' '}
            patient(s), average treatment cost{' '}
            <strong>£{result.AverageTreatmentCost.toFixed(2)}</strong>.
          </p>

          {!result.conditionMet && <p>{result.message}</p>}

          {result.conditionMet && (
            <div>
              <p>
                The average (£{result.AverageTreatmentCost.toFixed(2)}) is
                greater than £{Number(result.threshold).toFixed(2)}, so all{' '}
                {result.returned} patient record(s) for {result.department} are
                shown below.
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <thead>
                    <tr>
                      <th>PatientID</th><th>PatientName</th><th>Age</th><th>Gender</th>
                      <th>City</th><th>Department</th><th>AdmissionDate</th>
                      <th>Diagnosis</th><th>DoctorAssigned</th><th>Status</th>
                      <th>LengthOfStay</th><th>TreatmentCost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.records.map((r) => (
                      <tr key={r.PatientID}>
                        <td>{r.PatientID}</td>
                        <td>{r.PatientName}</td>
                        <td>{r.Age}</td>
                        <td>{r.Gender}</td>
                        <td>{r.City}</td>
                        <td>{r.Department}</td>
                        <td>{formatDate(r.AdmissionDate)}</td>
                        <td>{r.Diagnosis}</td>
                        <td>{r.DoctorAssigned}</td>
                        <td>{r.Status}</td>
                        <td>{r.LengthOfStay}</td>
                        <td>£{r.TreatmentCost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AverageCostSearch
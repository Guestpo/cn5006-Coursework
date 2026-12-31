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

function LengthOfStaySearch() {
  const [department, setDepartment] = useState('')
  const [minStay, setMinStay] = useState('')
  const [records, setRecords] = useState([])
  const [totalMatches, setTotalMatches] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async (event) => {
    event.preventDefault()
    setError('')
    setRecords([])
    setTotalMatches(null)
    setSearched(false)

    if (!department) {
      setError('Please select a department')
      return
    }
    const stayValue = Number(minStay)
    if (minStay === '' || Number.isNaN(stayValue) || stayValue < 0) {
      setError('Please enter a minimum length of stay of 0 or more')
      return
    }

    setLoading(true)
    try {
      const response = await axios.get(API_BASE + 'searchbylengthofstay', {
        params: { department, minStay: stayValue }
      })
      setRecords(response.data.records)
      setTotalMatches(response.data.totalMatches)
      setSearched(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to search patients')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: '10px auto', textAlign: 'left', padding: '0 12px' }}>
      <h3>Patient Length of Stay Search</h3>
      <p>
        Shows the first 10 patients in a selected department whose length of
        stay is greater than the value entered.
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
          <label htmlFor="minStay" style={{ display: 'block', fontWeight: 600 }}>
            Minimum Length of Stay (days):
          </label>
          <input
            id="minStay"
            type="number"
            min="0"
            value={minStay}
            onChange={(e) => setMinStay(e.target.value)}
            required
            style={{ padding: 6, width: 180 }}
          />
        </div>

        <button type="submit" disabled={loading} style={{ padding: '8px 16px' }}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}

      {searched && !error && records.length === 0 && (
        <p>
          No patients found in {department} with length of stay greater than{' '}
          {minStay} days.
        </p>
      )}

      {searched && records.length > 0 && (
        <div>
          <p>
            Showing {records.length} of {totalMatches} matching patient(s) in{' '}
            {department} with length of stay &gt; {minStay} days.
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
                {records.map((r) => (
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
  )
}

export default LengthOfStaySearch
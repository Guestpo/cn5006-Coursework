import { useState, useEffect } from 'react'
import axios from 'axios'

function DepartmentStats() {

    const [statistics, setStatistics] = useState([])

    const [error, setError] = useState('')

    const [loading, setLoading] = useState(true)

    useEffect(() => {

        const fetchStatistics = async () => {
            try {
                const response = await axios.get('/departmentstats')

                setStatistics(response.data)

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load department statistics'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchStatistics()

    }, [])

    return (
        <div>
            <h2>Department Statistics</h2>

            {loading && <p>Loading statistics...</p>}

            {error && <p role="alert">{error}</p>}

            {!loading && !error && statistics.length === 0 && (
                <p>No department statistics found.</p>
            )}

            {!loading && !error && statistics.length > 0 && (
                <table border="1" cellPadding="10">
                    <thead>
                        <tr>
                            <th>Department</th>
                            <th>Patient Count</th>
                            <th>Average Length of Stay</th>
                            <th>Total Treatment Cost</th>
                        </tr>
                    </thead>

                    <tbody>
                        {statistics.map((department) => (
                            <tr key={department._id}>
                                <td>{department._id}</td>

                                <td>{department.PatientCount}</td>

                                <td>
                                    {department.AverageLengthOfStay.toFixed(2)} days
                                </td>

                                <td>
                                    £{department.TotalTreatmentCost.toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    )
}

export default DepartmentStats
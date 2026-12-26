import { useState } from 'react'
import axios from 'axios'

function DepartmentCost() {

    const [department, setDepartment] = useState('')

    const [result, setResult] = useState(null)

    const [error, setError] = useState('')

    const handleSearch = async (event) => {
        event.preventDefault()

        setError('')
        setResult(null)

        if (!department.trim()) {
            setError('Please enter a department')
            return
        }

        try {
            const response = await axios.get(
                `/departmentcost/${encodeURIComponent(department.trim())}`
            )

            setResult(response.data)

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to retrieve department information'
            )
        }
    }

    return (
        <div>
            <h2>Department Treatment Cost</h2>

            <form onSubmit={handleSearch}>
                <label htmlFor="department">
                    Enter Department:
                </label>

                <input
                    id="department"
                    type="text"
                    value={department}
                    onChange={(event) =>
                        setDepartment(event.target.value)
                    }
                    placeholder="e.g. Cardiology"
                />

                <button type="submit">
                    Search
                </button>
            </form>

            {error && <p role="alert">{error}</p>}

            {result && (
                <div>
                    <h3>Results for {result.Department}</h3>

                    <p>
                        Total Treatment Cost: £
                        {result.TotalTreatmentCost.toFixed(2)}
                    </p>

                    <p>
                        Average Length of Stay:
                        {' '}
                        {result.AverageLengthOfStay.toFixed(2)} days
                    </p>
                </div>
            )}
        </div>
    )
}

export default DepartmentCost
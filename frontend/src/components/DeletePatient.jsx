import { useState } from 'react'
import axios from 'axios'

function DeletePatient() {

    const [city, setCity] = useState('')

    const [status, setStatus] = useState('')

    const [message, setMessage] = useState('')

    const handleDelete = async (event) => {
        event.preventDefault()
        setMessage('')

        if (!city.trim() || !status) {
            setMessage('Please enter a city and select a status')
            return
        }

        const confirmed = window.confirm(
            `Delete ALL patients in ${city.trim()} with status ${status}?`
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await axios.delete('/deletepatient', {
                data: {
                    City: city.trim(),
                    Status: status
                }
            })

            setMessage(
                `${response.data.deletedCount} patient record(s) deleted`
            )

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to delete patient records'
            )
        }
    }

    return (
        <div>
            <h2>Delete Patient Records</h2>

            <form onSubmit={handleDelete}>
                <div>
                    <label htmlFor="city">City:</label>

                    <input
                        id="city"
                        type="text"
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        placeholder="Enter city"
                    />
                </div>

                <div>
                    <label htmlFor="status">Patient Status:</label>

                    <select
                        id="status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                    >
                        <option value="">Select status</option>
                        <option value="Admitted">Admitted</option>
                        <option value="Discharged">Discharged</option>
                        <option value="Under Treatment">
                            Under Treatment
                        </option>
                    </select>
                </div>

                <button type="submit">
                    Delete Patients
                </button>
            </form>

            <p role="status">{message}</p>
        </div>
    )
}

export default DeletePatient
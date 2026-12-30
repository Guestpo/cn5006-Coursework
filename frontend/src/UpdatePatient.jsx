import React, { useState } from 'react'
import axios from 'axios'
import 'bootstrap/dist/css/bootstrap.min.css'

const emptyPatient = {
  PatientID: '', PatientName: '', Age: '', Gender: '', City: '', Department: '',
  AdmissionDate: '', Diagnosis: '', DoctorAssigned: '', Status: '',
  LengthOfStay: '', TreatmentCost: ''
}

const types = { Age: 'number', AdmissionDate: 'date', LengthOfStay: 'number', TreatmentCost: 'number' }

function UpdatePatient() {
  const [state, setState] = useState(emptyPatient)
  const [message, setMessage] = useState('')

  let url = 'https://zany-yodel-77jvx44xr5wv2wrxx-5000.app.github.dev/'

  const handleChange = (e) => {
    const value = e.target.value
    setState({
      ...state,
      [e.target.name]: value
    })
  }

  const OnSubmit = (e) => {
    e.preventDefault()

    // send only the boxes that were filled in
    let updatedata = {}
    for (let key in state) {
      if (state[key] !== '') {
        updatedata[key] = state[key]
      }
    }

    axios.post(url + 'updatepatient', updatedata)
      .then(res => {
        console.log(res.data)
        setMessage(res.data.message)
        setState(emptyPatient)
      })
      .catch(error => {
        console.log(error)
        let text = 'Error: patient was not updated'
        if (error.response && error.response.data.message) {
          text = error.response.data.message
        }
        setMessage(text)
      })
  }

  return (
    <div className="container" style={{ marginTop: 10 }}>
      <h3>Update Patient</h3>
      <p>Enter the Patient ID, then fill in only what you want to change.</p>
      <form onSubmit={OnSubmit}>
        {Object.keys(emptyPatient).map(field => (
          <div className="form-group" key={field}>
            <label>{field}:</label>
            <input className="form-control" type={types[field] || 'text'} name={field}
              value={state[field]} onChange={handleChange}
              required={field === 'PatientID'} />
          </div>
        ))}
        <br />
        <input type="submit" value="Update Patient" className="btn btn-primary" />
      </form>
      {message && <div className="alert alert-info mt-3">{message}</div>}
    </div>
  )
}

export default UpdatePatient
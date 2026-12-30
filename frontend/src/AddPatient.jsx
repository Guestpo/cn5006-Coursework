import React, { useState } from 'react'
import axios from 'axios'
import 'bootstrap/dist/css/bootstrap.min.css'

const emptyPatient = {
  PatientID: '', PatientName: '', Age: '', Gender: '', City: '', Department: '',
  AdmissionDate: '', Diagnosis: '', DoctorAssigned: '', Status: '',
  LengthOfStay: '', TreatmentCost: ''
}

function AddPatient() {
  const [state, setState] = useState(emptyPatient)
  const [message, setMessage] = useState('')

  // on your own laptop this would be "http://localhost:5000/"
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
    axios.post(url + 'addpatient', state)
      .then(res => {
        console.log(res.data)
        setMessage(res.data.message)
        setState(emptyPatient)
      })
      .catch(error => {
        console.log(error)
        setMessage('Error: patient was not added')
      })
  }

  return (
    <div className="container" style={{ marginTop: 10 }}>
      <h3>Add Patient</h3>
      <form onSubmit={OnSubmit}>
        <div className="form-group">
          <label>Patient ID:</label>
          <input className="form-control" type="text" name="PatientID" value={state.PatientID} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Patient Name:</label>
          <input className="form-control" type="text" name="PatientName" value={state.PatientName} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Age:</label>
          <input className="form-control" type="number" name="Age" value={state.Age} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Gender:</label>
          <select className="form-control" name="Gender" value={state.Gender} onChange={handleChange} required>
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
        <div className="form-group">
          <label>City:</label>
          <input className="form-control" type="text" name="City" value={state.City} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Department:</label>
          <input className="form-control" type="text" name="Department" value={state.Department} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Admission Date:</label>
          <input className="form-control" type="date" name="AdmissionDate" value={state.AdmissionDate} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Diagnosis:</label>
          <input className="form-control" type="text" name="Diagnosis" value={state.Diagnosis} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Doctor Assigned:</label>
          <input className="form-control" type="text" name="DoctorAssigned" value={state.DoctorAssigned} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Status:</label>
          <select className="form-control" name="Status" value={state.Status} onChange={handleChange} required>
            <option value="">Select</option>
            <option value="Admitted">Admitted</option>
            <option value="Discharged">Discharged</option>
            <option value="Under Treatment">Under Treatment</option>
          </select>
        </div>
        <div className="form-group">
          <label>Length Of Stay (days):</label>
          <input className="form-control" type="number" name="LengthOfStay" value={state.LengthOfStay} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Treatment Cost (£):</label>
          <input className="form-control" type="number" name="TreatmentCost" value={state.TreatmentCost} onChange={handleChange} required />
        </div>
        <br />
        <input type="submit" value="Add Patient" className="btn btn-primary" />
      </form>
      {message && <div className="alert alert-info mt-3">{message}</div>}
    </div>
  )
}

export default AddPatient
// TEMPORARY: Task 1.2 belongs to Person 1. This version exists so the server
// can run. Replace it with Person 1's file, keeping the same field names.
const mongoose = require('mongoose')

const requiredText = { type: String, required: true, trim: true }

const patientSchema = new mongoose.Schema({
    PatientID: { ...requiredText, unique: true },
    PatientName: requiredText,
    Age: { type: Number, required: true, min: 0, max: 120 },
    Gender: { type: String, required: true, enum: ['Male', 'Female'] },
    City: requiredText,
    Department: requiredText,
    AdmissionDate: { type: Date, required: true },
    Diagnosis: requiredText,
    DoctorAssigned: requiredText,
    Status: {
        type: String,
        required: true,
        enum: ['Admitted', 'Discharged', 'Under Treatment']
    },
    LengthOfStay: { type: Number, required: true, min: 0 },
    TreatmentCost: { type: Number, required: true, min: 0 }
})

// The third argument is the exact MongoDB collection name
module.exports = mongoose.model('Patient', patientSchema, 'HospitalData')

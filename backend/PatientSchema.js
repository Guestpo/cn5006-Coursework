let mongoose = require('mongoose')

const PatientSchema = new mongoose.Schema({
    PatientID:      { type: String, required: true, unique: true },
    PatientName:    { type: String, required: true },
    Age:            { type: Number, required: true, min: 0, max: 120 },
    Gender:         { type: String, required: true, enum: ['Male', 'Female'] },
    City:           { type: String, required: true },
    Department:     { type: String, required: true },
    AdmissionDate:  { type: Date,   required: true },
    Diagnosis:      { type: String, required: true },
    DoctorAssigned: { type: String, required: true },
    Status:         { type: String, required: true,
                      enum: ['Admitted', 'Discharged', 'Under Treatment'] },
    LengthOfStay:   { type: Number, required: true, min: 0 },
    TreatmentCost:  { type: Number, required: true, min: 0 }
})

module.exports = mongoose.model('PatientModel', PatientSchema, 'PatientData')
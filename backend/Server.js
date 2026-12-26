const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const connectDB = require('./Mongodbconnect')
const Patient = require('./PatientSchema')

const app = express()
app.use(cors())                 
app.use(bodyParser.json())      


app.post('/addpatient', async (req, res) => {
    try {
        const patient = new Patient(req.body)
        const saved = await patient.save()
        res.status(201).json({ message: 'Patient added', patient: saved })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'PatientID already exists' })
        }
        res.status(400).json({ message: error.message })
    }
})

// Task 1.6: update one patient by PatientID
app.post('/updatepatient', async (req, res) => {
    try {
        const { PatientID, ...update } = req.body || {}
        if (!PatientID) {
            return res.status(400).json({ message: 'PatientID is required' })
        }
        const updated = await Patient.findOneAndUpdate(
            { PatientID: String(PatientID) },     
            { $set: update },                     
            { returnDocument: 'after', runValidators: true }
        )
        if (!updated) {
            return res.status(404).json({ message: 'Patient not found' })
        }
        res.json({ message: 'Patient updated', patient: updated })
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
})

app.delete('/deletepatient', async (req, res) => {
    try {
        const { City, Status } = req.body || {}

        if (!City || !Status) {
            return res.status(400).json({
                message: 'City and Status are required'
            })
        }

        const result = await Patient.deleteMany({
            City: City,
            Status: Status
        })

        res.json({
            message: 'Delete operation completed',
            deletedCount: result.deletedCount
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

app.get('/departmentcost/:department', async (req, res) => {
    try {
        const department = req.params.department

        const patients = await Patient.find({
            Department: department
        })

        if (patients.length === 0) {
            return res.status(404).json({
                message: 'No patients found in this department'
            })
        }

        const totalCost = patients.reduce(
            (total, patient) => total + patient.TreatmentCost,
            0
        )

        const totalStay = patients.reduce(
            (total, patient) => total + patient.LengthOfStay,
            0
        )

        const averageStay = totalStay / patients.length

        res.json({
            Department: department,
            TotalTreatmentCost: totalCost,
            AverageLengthOfStay: averageStay
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

app.get('/departmentstats', async (req, res) => {
    try {

        const statistics = await Patient.aggregate([
            {
                $group: {
                    _id: '$Department',

                    PatientCount: { $sum: 1 },

                    AverageLengthOfStay: {
                        $avg: '$LengthOfStay'
                    },

                    TotalTreatmentCost: {
                        $sum: '$TreatmentCost'
                    }
                }
            },

            {
                $sort: { _id: 1 }
            }
        ])

        res.json(statistics)

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
})

connectDB().then(() => {
    app.listen(5000, () => console.log('Server running on port 5000'))
})
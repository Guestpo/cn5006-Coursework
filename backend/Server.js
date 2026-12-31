// Task 1.4: Express web server
require('dotenv').config({ quiet: true })
const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const connectDB = require('./Mongodbconnect')
const Patient = require('./PatientSchema')

const app = express()
app.use(cors())             // lets the React app (another port) call this API
app.use(bodyParser.json())  // turns JSON request bodies into req.body

// Health check: open http://localhost:5000/ to see that the server is running
app.get('/', (req, res) => {
    res.json({ message: 'Hospital REST API is running' })
})

// Task 1.5: add one patient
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

// Task 1.7: delete every patient with the given City and Status
app.post('/deletepatient', async (req, res) => {
    try {
        const { City, Status } = req.body || {}

        // Only accept text: an object such as {"$ne": null} would be run as a
        // MongoDB operator and could delete every record
        if (typeof City !== 'string' || typeof Status !== 'string' ||
            !City.trim() || !Status.trim()) {
            return res.status(400).json({
                message: 'City and Status are required and must be text'
            })
        }

        const result = await Patient.deleteMany({
            City: City.trim(),
            Status: Status.trim()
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

// Task 1.8: total cost and average stay for one department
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

// Task 1.11: statistics for every department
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

// ---------- Task 1.9: first 10 patients with LengthOfStay > value for a Department ----------
app.get('/searchbylengthofstay', async (req, res) => {
    try {
        const department = String(req.query.department || '').trim()
        const minStayRaw = req.query.minStay

        if (!department) {
            return res.status(400).json({ message: 'Department is required' })
        }

        const minStay = Number(minStayRaw)
        if (
            minStayRaw === undefined ||
            String(minStayRaw).trim() === '' ||
            Number.isNaN(minStay) ||
            minStay < 0
        ) {
            return res.status(400).json({
                message: 'minStay must be a number greater than or equal to 0'
            })
        }

        const filter = {
            Department: department,
            LengthOfStay: { $gt: minStay }
        }

        const totalMatches = await Patient.countDocuments(filter)
        const records = await Patient.find(filter, { _id: 0, __v: 0 })
            .sort({ LengthOfStay: -1, PatientID: 1 })
            .limit(10)

        res.json({
            department,
            minStay,
            totalMatches,
            returned: records.length,
            records
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})
// ---------- Task 1.10: all patients of a Department when the Department's average TreatmentCost > threshold ----------
app.get('/searchbyavgcost', async (req, res) => {
    try {
        const department = String(req.query.department || '').trim()
        const thresholdRaw = req.query.threshold

        if (!department) {
            return res.status(400).json({ message: 'Department is required' })
        }

        const threshold = Number(thresholdRaw)
        if (
            thresholdRaw === undefined ||
            String(thresholdRaw).trim() === '' ||
            Number.isNaN(threshold) ||
            threshold < 0
        ) {
            return res.status(400).json({
                message: 'threshold must be a number greater than or equal to 0'
            })
        }

        const summary = await Patient.aggregate([
            { $match: { Department: department } },
            {
                $group: {
                    _id: '$Department',
                    AverageTreatmentCost: { $avg: '$TreatmentCost' },
                    PatientCount: { $sum: 1 }
                }
            }
        ])

        if (summary.length === 0) {
            return res.status(404).json({
                message: `No patients found in department "${department}"`
            })
        }

        const { AverageTreatmentCost, PatientCount } = summary[0]
        const conditionMet = AverageTreatmentCost > threshold

        if (!conditionMet) {
            return res.json({
                department,
                threshold,
                AverageTreatmentCost,
                PatientCount,
                conditionMet: false,
                returned: 0,
                records: [],
                message: `Average treatment cost is £${AverageTreatmentCost.toFixed(2)}, which is not greater than £${threshold.toFixed(2)}`
            })
        }

        const records = await Patient.find(
            { Department: department },
            { _id: 0, __v: 0 }
        ).sort({ PatientID: 1 })

        res.json({
            department,
            threshold,
            AverageTreatmentCost,
            PatientCount,
            conditionMet: true,
            returned: records.length,
            records
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// Add new endpoints ABOVE this line. The two handlers below must stay last.

// No endpoint matched the request
app.use((req, res) => {
    res.status(404).json({ message: `No endpoint for ${req.method} ${req.path}` })
})

// Errors raised outside the endpoints' own try/catch, e.g. malformed JSON.
// Express recognises an error handler by its four parameters.
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)
    const status = error.status || 500
    if (status >= 500) console.error(error)
    res.status(status).json({
        message: error.type === 'entity.parse.failed'
            ? 'Request body is not valid JSON'
            : status < 500 ? error.message : 'Internal server error'
    })
})

// Connect to the database first, then accept requests
const startServer = async () => {
    try {
        await connectDB()
    } catch (error) {
        console.error('Could not connect to MongoDB:', error.message)
        process.exit(1)
    }

    const port = process.env.PORT || 5000
    app.listen(port, (error) => {
        if (error) {
            console.error(`Could not start on port ${port}:`, error.message)
            process.exit(1)
        }
        console.log(`Server running on port ${port}`)
    })
}

// Start only when run directly (node Server.js), not when the tests import app
if (require.main === module) {
    startServer()
}

module.exports = app

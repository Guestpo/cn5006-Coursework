// Loads a CSV file into a LOCAL test database, REPLACING what is there.
// It never uses Mongodbconnect.js, because that is the team's shared database.
// Usage: npm run seed                      (uses data/UKHospitalData.csv)
//        npm run seed -- path/to/file.csv
require('dotenv').config({ quiet: true })
const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')
const { parse } = require('csv-parse/sync')
const Patient = require('./PatientSchema')

const defaultFile = path.join(__dirname, 'data', 'UKHospitalData.csv')

// The CSV writes dates as DD/MM/YYYY, but JavaScript reads 06/09/2026 as
// 9 June and rejects 20/06/2026, so convert to YYYY-MM-DD first
const toIsoDate = (text) => {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
    const iso = match && `${match[3]}-${match[2]}-${match[1]}`
    const date = new Date(iso || NaN)
    // The second check catches impossible dates such as 31/02/2026
    if (isNaN(date) || date.toISOString().slice(0, 10) !== iso) {
        throw new Error(`AdmissionDate "${text}" is not a valid DD/MM/YYYY date`)
    }
    return iso
}

const seed = async () => {
    const file = process.argv[2] || defaultFile
    const rows = parse(fs.readFileSync(file), {
        columns: true,
        bom: true,
        trim: true,
        skip_empty_lines: true
    })
    if (rows.length === 0) throw new Error(`${file} has no data rows`)

    // Check every row before touching the database, so that a bad file
    // cannot leave the collection empty
    const ids = new Set()
    const patients = []
    for (const [index, row] of rows.entries()) {
        try {
            const patient = new Patient({ ...row, AdmissionDate: toIsoDate(row.AdmissionDate) })
            await patient.validate()
            if (ids.has(patient.PatientID)) {
                throw new Error(`duplicate PatientID ${patient.PatientID}`)
            }
            ids.add(patient.PatientID)
            patients.push(patient)
        } catch (error) {
            throw new Error(`Data row ${index + 1}: ${error.message}`)
        }
    }

    await mongoose.connect('mongodb://127.0.0.1:27017/hospital', { serverSelectionTimeoutMS: 5000 })
    await Patient.deleteMany({})
    await Patient.insertMany(patients)
    console.log(`Imported ${patients.length} patients from ${path.basename(file)}`)
}

seed()
    .catch((error) => {
        console.error('Import failed:', error.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())

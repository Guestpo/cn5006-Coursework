// Black-box API tests. They use their own hospital_test database, which is
// dropped before and after the run, so the real data is never touched.
require('dotenv').config({ quiet: true })
const { test, before, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const app = require('../Server')
const Patient = require('../PatientSchema')

let server
let baseUrl

const patient = (id, changes = {}) => ({
    PatientID: id,
    PatientName: 'Test Person',
    Age: 40,
    Gender: 'Female',
    City: 'London',
    Department: 'Cardiology',
    AdmissionDate: '2026-01-15',
    Diagnosis: 'Angina',
    DoctorAssigned: 'Dr. Test',
    Status: 'Admitted',
    LengthOfStay: 4,
    TreatmentCost: 1000,
    ...changes
})

const send = async (method, path, body) => {
    const response = await fetch(baseUrl + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: typeof body === 'string' ? body : JSON.stringify(body)
    })
    return { status: response.status, body: await response.json() }
}

before(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', {
        dbName: 'hospital_test',
        serverSelectionTimeoutMS: 5000
    })
    assert.equal(mongoose.connection.name, 'hospital_test')
    await mongoose.connection.dropDatabase()
    await Patient.init()
    server = app.listen(0)
    await new Promise((resolve) => server.once('listening', resolve))
    baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
    server?.closeAllConnections()
    server?.close()
    if (mongoose.connection.name === 'hospital_test') {
        await mongoose.connection.dropDatabase()
    }
    await mongoose.disconnect()
})

beforeEach(async () => {
    await Patient.deleteMany({})
    await Patient.insertMany([
        patient('T1'),
        patient('T2', { LengthOfStay: 8, TreatmentCost: 3000 }),
        patient('T3', { City: 'Leeds', Department: 'Neurology', TreatmentCost: 500 })
    ])
})

test('health check responds', async () => {
    assert.equal((await send('GET', '/')).status, 200)
})

test('unknown endpoint returns a JSON 404', async () => {
    const result = await send('GET', '/nothing')
    assert.equal(result.status, 404)
    assert.match(result.body.message, /No endpoint/)
})

test('malformed JSON returns 400', async () => {
    const result = await send('POST', '/addpatient', '{bad')
    assert.equal(result.status, 400)
    assert.equal(result.body.message, 'Request body is not valid JSON')
})

test('add: valid, duplicate and invalid patients', async () => {
    assert.equal((await send('POST', '/addpatient', patient('T4'))).status, 201)
    assert.equal((await send('POST', '/addpatient', patient('T4'))).status, 409)
    assert.equal((await send('POST', '/addpatient', patient('T5', { Age: -1 }))).status, 400)
    assert.equal((await send('POST', '/addpatient', patient('T5', { Status: 'Lost' }))).status, 400)
    assert.equal(await Patient.countDocuments(), 4)
})

test('update: success, unknown ID, missing ID and invalid value', async () => {
    const updated = await send('POST', '/updatepatient', { PatientID: 'T1', City: 'Bristol' })
    assert.equal(updated.status, 200)
    assert.equal(updated.body.patient.City, 'Bristol')
    assert.equal((await send('POST', '/updatepatient', { PatientID: 'X', Age: 5 })).status, 404)
    assert.equal((await send('POST', '/updatepatient', { Age: 5 })).status, 400)
    assert.equal((await send('POST', '/updatepatient', { PatientID: 'T1', Age: 500 })).status, 400)
})

test('delete: removes only records matching both City and Status', async () => {
    const result = await send('POST', '/deletepatient', { City: 'London', Status: 'Admitted' })
    assert.equal(result.status, 200)
    assert.equal(result.body.deletedCount, 2)
    assert.equal(await Patient.countDocuments(), 1)
})

test('delete: rejects missing values and query operators', async () => {
    assert.equal((await send('POST', '/deletepatient', { City: 'London' })).status, 400)
    const attack = { City: { $ne: null }, Status: { $ne: null } }
    assert.equal((await send('POST', '/deletepatient', attack)).status, 400)
    assert.equal(await Patient.countDocuments(), 3)
})

test('department cost: correct totals, and 404 for unknown department', async () => {
    const result = await send('GET', '/departmentcost/Cardiology')
    assert.equal(result.status, 200)
    assert.deepEqual(result.body, {
        Department: 'Cardiology',
        TotalTreatmentCost: 4000,
        AverageLengthOfStay: 6
    })
    assert.equal((await send('GET', '/departmentcost/Nowhere')).status, 404)
})

test('department stats: one correct row per department', async () => {
    const result = await send('GET', '/departmentstats')
    assert.deepEqual(result.body, [
        { _id: 'Cardiology', PatientCount: 2, AverageLengthOfStay: 6, TotalTreatmentCost: 4000 },
        { _id: 'Neurology', PatientCount: 1, AverageLengthOfStay: 4, TotalTreatmentCost: 500 }
    ])
})

test('length of stay search: only stays above the minimum, at most 10', async () => {
    const result = await send('GET', '/searchbylengthofstay?department=Cardiology&minStay=4')
    assert.equal(result.status, 200)
    assert.deepEqual(result.body.records.map((r) => r.PatientID), ['T2'])
    await Patient.insertMany(Array.from({ length: 12 }, (_, i) => patient('L' + i, { LengthOfStay: 20 })))
    const many = await send('GET', '/searchbylengthofstay?department=Cardiology&minStay=4')
    assert.equal(many.body.records.length, 10)
    assert.equal(many.body.totalMatches, 13)
    assert.equal((await send('GET', '/searchbylengthofstay?department=Cardiology')).status, 400)
})

test('average cost search: returns records only when the average is higher', async () => {
    const above = await send('GET', '/searchbyavgcost?department=Cardiology&threshold=1999')
    assert.equal(above.body.records.length, 2)
    const equal = await send('GET', '/searchbyavgcost?department=Cardiology&threshold=2000')
    assert.equal(equal.body.conditionMet, false)
    assert.equal(equal.body.records.length, 0)
    assert.equal((await send('GET', '/searchbyavgcost?department=Nowhere&threshold=1')).status, 404)
})

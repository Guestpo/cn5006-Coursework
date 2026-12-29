// TEMPORARY: Task 1.3 belongs to Person 1. Replace with Person 1's file.
// It must export a function that returns a promise.
const mongoose = require('mongoose')
require('./PatientSchema')

const connectDB = async () => {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hospital'
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`)
}

module.exports = connectDB

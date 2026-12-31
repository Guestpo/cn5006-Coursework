const mongoose = require('mongoose')
require('./PatientSchema')

const MONGO_URI = 'mongodb+srv://lesliewamiash_db_user:e0KxnD8rOTMOGgSP@hospitaldata.c1fzbp7.mongodb.net/HospitalDB?retryWrites=true&w=majority'

async function connectDB() {
    try {
        await mongoose.connect(MONGO_URI)
        console.log(`Connected to database: ${mongoose.connection.name}`)
    } catch (error) {
        console.error(`Error occurred: ${error.message}`)
        process.exit(1)
    }
}

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected')
})

module.exports = connectDB

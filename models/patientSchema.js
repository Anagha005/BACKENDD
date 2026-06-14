const mongoose = require('mongoose')

const patientSchema = new mongoose.Schema({
    name:           { type: String, required: true },
    age:            { type: Number, required: true },
    gender:         { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    phone:          { type: String, required: true },
    email:          { type: String },
    bloodGroup:     { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-'] },
    address:        { type: String },
    medicalHistory: { type: String },
    registeredAt:   { type: Date, default: Date.now }
})

module.exports = mongoose.model('Patient', patientSchema)
const mongoose = require('mongoose')

const doctorSchema = new mongoose.Schema({
    name:           { type: String, required: true },
    specialization: { type: String, required: true },
    phone:          { type: String, required: true },
    email:          { type: String },
    experience:     { type: Number },
    qualification:  { type: String },
    availability:   { type: String, default: 'Available' },
    joiningDate:    { type: Date, default: Date.now }
})

module.exports = mongoose.model('Doctor', doctorSchema)
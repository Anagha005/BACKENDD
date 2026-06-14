const mongoose = require('mongoose')

const appointmentSchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor',  required: true },
    date:      { type: Date,   required: true },
    time:      { type: String, required: true },
    reason:    { type: String },
    status:    { type: String, enum: ['Scheduled','Completed','Cancelled'], default: 'Scheduled' },
    notes:     { type: String },
    createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Appointment', appointmentSchema)
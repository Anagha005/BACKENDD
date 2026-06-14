const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('./models/userSchema')

const Patient = require('./models/patientSchema')
const Doctor = require('./models/doctorSchema')
const Appointment = require('./models/appointmentSchema')
const authMiddleware = require('./middleware/auth')
const app = express()
app.use(express.json())
app.use(cors())

const dbUrl = process.env.MONGODBURL
async function main() {
    await mongoose.connect(dbUrl)
}
main()
    
    .then(() => console.log("DB connected"))
    .catch(err => console.log("❌ DB Error:", err.message))  // add this line
// ==================== AUTH ====================

app.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body
        const existing = await User.findOne({ email })
        if (existing) {
            return res.status(400).json({ error: "Email already registered" })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const user = new User({ name, email, password: hashedPassword, role })
        await user.save()
        res.status(201).json({ message: "User registered successfully" })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({ error: "User not found" })
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid password" })
        }
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )
        res.status(200).json({
            message: "Login successful",
            token,
            user: { name: user.name, email: user.email, role: user.role }
        })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

// ==================== PATIENTS ====================

app.post('/patients', async (req, res) => {
    try {
        const { name, age, gender, phone, email, bloodGroup, address, medicalHistory } = req.body
        const patient = new Patient({ name, age, gender, phone, email, bloodGroup, address, medicalHistory })
        await patient.save()
        res.status(201).json({ message: "Patient added", data: patient })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.get('/patients', async (req, res) => {
    try {
        const patients = await Patient.find()
        res.status(200).json({ message: "Patients fetched", data: patients })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.get('/patients/:id', async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id)
        if (!patient) return res.status(404).json({ message: "Patient not found" })
        res.status(200).json({ data: patient })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.patch('/patients/:id', async (req, res) => {
    try {
        const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true })
        res.status(200).json({ message: "Patient updated", data: patient })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.delete('/patients/:id', async (req, res) => {
    try {
        const patient = await Patient.findByIdAndDelete(req.params.id)
        if (!patient) return res.status(404).json({ message: "Patient not found" })
        res.status(200).json({ message: "Patient deleted" })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

// ==================== DOCTORS ====================

app.post('/doctors', async (req, res) => {
    try {
        const doctor = new Doctor(req.body)
        await doctor.save()
        res.status(201).json({ message: "Doctor added", data: doctor })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.get('/doctors', async (req, res) => {
    try {
        const doctors = await Doctor.find()
        res.status(200).json({ message: "Doctors fetched", data: doctors })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.get('/doctors/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id)
        if (!doctor) return res.status(404).json({ message: "Doctor not found" })
        res.status(200).json({ data: doctor })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.patch('/doctors/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true })
        res.status(200).json({ message: "Doctor updated", data: doctor })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.delete('/doctors/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndDelete(req.params.id)
        if (!doctor) return res.status(404).json({ message: "Doctor not found" })
        res.status(200).json({ message: "Doctor deleted" })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

// ==================== APPOINTMENTS ====================

app.post('/appointments', async (req, res) => {
    try {
        const appointment = new Appointment(req.body)
        await appointment.save()
        const populated = await appointment.populate(['patientId', 'doctorId'])
        res.status(201).json({ message: "Appointment created", data: populated })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.get('/appointments', async (req, res) => {
    try {
        const appointments = await Appointment.find().populate('patientId').populate('doctorId')
        res.status(200).json({ message: "Appointments fetched", data: appointments })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.patch('/appointments/:id', async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate('patientId').populate('doctorId')
        res.status(200).json({ message: "Appointment updated", data: appointment })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

app.delete('/appointments/:id', async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndDelete(req.params.id)
        if (!appointment) return res.status(404).json({ message: "Appointment not found" })
        res.status(200).json({ message: "Appointment deleted" })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

// ==================== STATS ====================

app.get('/stats', async (req, res) => {
    try {
        const [patients, doctors, appointments] = await Promise.all([
            Patient.countDocuments(),
            Doctor.countDocuments(),
            Appointment.countDocuments()
        ])
        const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
        const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999)
        const todayAppointments = await Appointment.countDocuments({
            date: { $gte: todayStart, $lte: todayEnd }
        })
        res.status(200).json({ patients, doctors, appointments, todayAppointments })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

const port = process.env.PORT || 3000
app.listen(port, () => {
    console.log(`Hospital server running on port ${port}`)
})
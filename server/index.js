const express = require('express');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// 1. MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/bulkmail')
    .then(() => console.log("Connected to MongoDB..."))
    .catch(err => console.error("Could not connect to MongoDB", err));

const MailSchema = new mongoose.Schema({
    subject: String,
    body: String,
    recipients: [String],
    status: String,
    date: { type: Date, default: Date.now }
});

const MailModel = mongoose.model('Mail', MailSchema);

// 2. Nodemailer Transporter
// Replace with your actual Gmail and App Password
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'immansamuel32@gmail.com', 
        pass: 'qeny xgyj okla moxp' 
    }
});

// 3. API Route to Send Email
app.post('/api/send-email', async (req, res) => {
    const { subject, body, recipients } = req.body;

    const mailOptions = {
        from: 'immansamuel32@gmail.com',
        to: recipients, // Accepts an array
        subject: subject,
        text: body
    };

    try {
        await transporter.sendMail(mailOptions);
        
        // Save to Database on Success
        const newMail = new MailModel({ subject, body, recipients, status: "Success" });
        await newMail.save();
        
        res.status(200).send({ message: "Emails sent and saved to DB!" });
    } catch (error) {
        console.log(error);
        
        // Save to Database on Failure
        const failedMail = new MailModel({ subject, body, recipients, status: "Failed" });
        await failedMail.save();
        
        res.status(500).send({ message: "Failed to send email." });
    }
});

// 4. API Route to Get History
// Check for typos in the path '/api/history'
app.get('/api/history', async (req, res) => {
    try {
        const history = await MailModel.find().sort({ date: -1 });
        res.json(history);
    } catch (err) {
        res.status(500).json({ message: "Failed to fetch history" });
    }
});

app.listen(5000, () => console.log('Backend server running on port 5000'));
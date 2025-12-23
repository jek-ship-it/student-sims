require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = 'students.json';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve frontend files

// Helper: Read Data
const readData = () => {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
};

// Helper: Write Data
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// --- ROUTES ---

// 1. GET /students - Return all students
app.get('/students', (req, res) => {
    const students = readData();
    res.json(students);
});

// 2. POST /students - Add a new student
app.post('/students', (req, res) => {
    const students = readData();
    const newStudent = req.body;
    
    // Simple Validation
    if (!newStudent.id || !newStudent.name || !newStudent.program) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    students.push(newStudent);
    writeData(students);
    res.json({ message: "Student added successfully", student: newStudent });
});

// 3. DELETE /students/:id - Delete a student
app.delete('/students/:id', (req, res) => {
    let students = readData();
    const { id } = req.params;
    const filteredStudents = students.filter(s => s.id !== id);
    
    if (students.length === filteredStudents.length) {
        return res.status(404).json({ error: "Student not found" });
    }

    writeData(filteredStudents);
    res.json({ message: "Student deleted successfully" });
});

// 4. POST /chat - LLM Integration
app.post('/chat', async (req, res) => {
    const { message } = req.body;
    const students = readData();

    // Construct the prompt with REAL data
    const systemPrompt = `
        You are an intelligent assistant for a Student Information System.
        Here is the current student dataset in JSON format:
        ${JSON.stringify(students)}
        
        Answer the user's question based strictly on this dataset. 
        If the answer involves counting or averaging, calculate it precisely based on the data provided.
        Keep answers concise and professional.
    `;

    try {
        // Example using Groq API (Compatible with OpenAI SDKs)
        // You can swap the URL for 'https://api.openai.com/v1/chat/completions' if using OpenAI
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions', 
            {
                model: "llama-3.1-8b-instant", // Or "gpt-4o" for OpenAI
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: message }
                ]
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.LLM_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const botReply = response.data.choices[0].message.content;
        res.json({ reply: botReply });

    } catch (error) {
        console.error("LLM Error:", error.response ? error.response.data : error.message);
        res.status(500).json({ reply: "Sorry, I encountered an error processing your request." });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
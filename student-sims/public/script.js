const API_URL = 'http://localhost:3000';

// --- STUDENT MANAGEMENT ---

// Load students on start
document.addEventListener('DOMContentLoaded', fetchStudents);

async function fetchStudents() {
    const res = await fetch(`${API_URL}/students`);
    const students = await res.json();
    renderTable(students);
}

// Render Table
function renderTable(students) {
    const tbody = document.getElementById('studentTableBody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const row = `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.program}</td>
                <td>${student.year}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="deleteStudent('${student.id}')">Delete</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Add Student
document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const newStudent = {
        id: document.getElementById('sid').value,
        name: document.getElementById('name').value,
        gmail: document.getElementById('gmail').value,
        age: parseInt(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        program: document.getElementById('program').value,
        year: document.getElementById('year').value
    };

    await fetch(`${API_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent)
    });

    document.getElementById('studentForm').reset();
    fetchStudents(); // Refresh table
});

// Delete Student
async function deleteStudent(id) {
    if(!confirm("Are you sure?")) return;
    await fetch(`${API_URL}/students/${id}`, { method: 'DELETE' });
    fetchStudents();
}

// Search Feature
document.getElementById('search').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#studentTableBody tr');
    
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
});

// --- AI CHAT FEATURE ---

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    // Display User Message
    addMessage(message, 'user-msg');
    input.value = '';
    
    // Show loading...
    const loadingId = addMessage("Thinking...", 'bot-msg');

    try {
        const res = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        
        const data = await res.json();
        
        // Remove loading and show response
        document.getElementById(loadingId).remove();
        addMessage(data.reply, 'bot-msg');

    } catch (error) {
        document.getElementById(loadingId).innerText = "Error connecting to AI.";
    }
}

function addMessage(text, className) {
    const chatBox = document.getElementById('chatBox');
    const msgDiv = document.createElement('div');
    const id = 'msg-' + Date.now();
    msgDiv.id = id;
    msgDiv.className = `message ${className}`;
    msgDiv.innerText = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight; // Auto scroll to bottom
    return id;
}

// Allow pressing "Enter" to send
document.getElementById('chatInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});
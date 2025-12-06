require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const authMiddleware = require('./middleware/authMiddleware');

const app = express();
app.use(express.json());

// Users database
const users = [
  { 
    id: 1, 
    username: 'olivia_w', 
    password: 'pass123', 
    role: 'user', 
    fullname: 'Olivia Williams' 
  },
  { 
    id: 2, 
    username: 'faris_a', 
    password: 'pass123', 
    role: 'user', 
    fullname: 'Fris Anderson' 
  },
  { 
    id: 3, 
    username: 'simba_k', 
    password: 'pass123', 
    role: 'user', 
    fullname: 'Simba Khan' 
  },
  { 
    id: 4, 
    username: 'admin', 
    password: 'admin123', 
    role: 'admin', 
    fullname: 'System Administrator' 
  }
];

// Student data
let students = [
  { 
    id: 1, 
    name: 'Olivia Williams', 
    grade: 'A+', 
    owner: 'olivia_w', 
    course: 'Computer Science',
    email: 'olivia.williams@university.edu'
  },
  { 
    id: 2, 
    name: 'Fris Anderson', 
    grade: 'B+', 
    owner: 'faris_a', 
    course: 'Data Analytics',
    email: 'faris.anderson@university.edu'
  },
  { 
    id: 3, 
    name: 'Simba Khan', 
    grade: 'A-', 
    owner: 'simba_k', 
    course: 'Web Development',
    email: 'simba.khan@university.edu'
  },
  { 
    id: 4, 
    name: 'Olivia Williams', 
    grade: 'A', 
    owner: 'olivia_w', 
    course: 'Cybersecurity',
    email: 'olivia.williams@university.edu'
  },
  { 
    id: 5, 
    name: 'Fris Anderson', 
    grade: 'B', 
    owner: 'faris_a', 
    course: 'AI & Machine Learning',
    email: 'faris.anderson@university.edu'
  }
];

// 1. LOGIN - Get JWT Token
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    return res.status(401).json({ 
      error: 'Login failed', 
      message: 'Wrong username or password' 
    });
  }
  
  const token = jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      role: user.role,
      fullname: user.fullname
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  
  res.json({ 
    success: true,
    message: `Welcome ${user.fullname}!`,
    token: token,
    user: {
      id: user.id,
      username: user.username,
      fullname: user.fullname,
      role: user.role
    }
  });
});

// 2. HEALTH CHECK
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Authentication API Server',
    version: '1.0.0',
    time: new Date().toISOString()
  });
});

// 3. PROTECTED GET ENDPOINT
app.get('/api/students', authMiddleware, (req, res) => {
  if (req.user.role === 'admin') {
    return res.json({
      success: true,
      message: 'Admin view - All students',
      user: req.user.fullname,
      students: students,
      count: students.length
    });
  }
  
  const userStudents = students.filter(s => s.owner === req.user.username);
  
  res.json({
    success: true,
    message: `Your student records, ${req.user.fullname}`,
    students: userStudents,
    count: userStudents.length
  });
});

// 4. PROTECTED DELETE ENDPOINT
app.delete('/api/students/:id', authMiddleware, (req, res) => {
  const studentId = parseInt(req.params.id);
  const studentIndex = students.findIndex(s => s.id === studentId);
  
  if (studentIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Not found',
      message: 'Student record not found'
    });
  }
  
  const student = students[studentIndex];
  
  if (req.user.role !== 'admin' && student.owner !== req.user.username) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: `You can only delete your own records, ${req.user.fullname}`
    });
  }
  
  const deletedStudent = students.splice(studentIndex, 1)[0];
  
  res.json({
    success: true,
    message: `Student record deleted by ${req.user.fullname}`,
    deleted: deletedStudent,
    remaining: students.length
  });
});

// 5. PUBLIC INFO
app.get('/', (req, res) => {
  res.json({
    message: 'Assignment 4 - Authentication API',
    author: 'Your Name',
    endpoints: {
      login: 'POST /login',
      health: 'GET /health',
      getStudents: 'GET /api/students (protected)',
      deleteStudent: 'DELETE /api/students/:id (protected)'
    }
  });
});

// Start server
const PORT = process.env.PORT || 0; // 0 means any available port
const server = app.listen(PORT, () => {
  const actualPort = server.address().port;
  console.log(`✅ Server running on http://localhost:${actualPort}`);
  console.log(`📝 Health check: http://localhost:${actualPort}/health`);
  console.log(`🔑 Test logins:`);
  console.log(`   Olivia: POST /login with {"username":"olivia_w","password":"pass123"}`);
  console.log(`   Faris:  POST /login with {"username":"faris_a","password":"pass123"}`);
  console.log(`   Simba:  POST /login with {"username":"simba_k","password":"pass123"}`);
  console.log(`   Admin:  POST /login with {"username":"admin","password":"admin123"}`);
});
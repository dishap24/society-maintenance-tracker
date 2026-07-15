import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Ensure directories exist
const dataDir = path.join(__dirname, 'data');
const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploads statically
app.use('/uploads', express.static(uploadsDir));

// Helper functions for reading/writing JSON
const getUsersPath = () => path.join(dataDir, 'users.json');
const getComplaintsPath = () => path.join(dataDir, 'complaints.json');
const getNoticesPath = () => path.join(dataDir, 'notices.json');

const readJSON = (filePath) => {
  try {
    if (!fs.existsSync(filePath)) return [];
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return [];
  }
};

const writeJSON = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
    return false;
  }
};

// Overdue helper
const getOverdueLimit = () => 7 * 24 * 60 * 60 * 1000; // 7 days in ms
const checkOverdue = (createdAt, status) => {
  if (status === 'Resolved') return false;
  const createdDate = new Date(createdAt);
  const now = new Date();
  return (now - createdDate) > getOverdueLimit();
};

// Setup Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// ================= AUTH ROUTES =================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const users = readJSON(getUsersPath());
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  // Return user without password
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser, token: `mock-jwt-token-${safeUser.id}` });
});

// ================= DASHBOARD ROUTES =================

app.get('/api/dashboard', (req, res) => {
  const { residentId } = req.query;
  let complaints = readJSON(getComplaintsPath());

  if (residentId) {
    complaints = complaints.filter(c => c.residentId === residentId);
  }

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'Open').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
    overdue: complaints.filter(c => checkOverdue(c.createdAt, c.status)).length
  };

  res.json(stats);
});

// ================= NOTICE BOARD ROUTES =================

app.get('/api/notices', (req, res) => {
  const notices = readJSON(getNoticesPath());

  // Important notices pinned at the top, newest first
  const sortedNotices = notices.sort((a, b) => {
    if (a.isImportant && !b.isImportant) return -1;
    if (!a.isImportant && b.isImportant) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  res.json(sortedNotices);
});

app.post('/api/notices', (req, res) => {
  const { title, content, isImportant, createdBy } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  const notices = readJSON(getNoticesPath());
  const newNotice = {
    id: `notice_${Date.now()}`,
    title,
    content,
    isImportant: !!isImportant,
    createdAt: new Date().toISOString(),
    createdBy: createdBy || 'Admin'
  };

  notices.push(newNotice);
  writeJSON(getNoticesPath(), notices);

  res.status(201).json(newNotice);
});

app.delete('/api/notices/:id', (req, res) => {
  const { id } = req.params;
  let notices = readJSON(getNoticesPath());
  const exists = notices.some(n => n.id === id);

  if (!exists) {
    return res.status(404).json({ message: 'Notice not found' });
  }

  notices = notices.filter(n => n.id !== id);
  writeJSON(getNoticesPath(), notices);

  res.json({ message: 'Notice deleted successfully' });
});

// ================= COMPLAINTS ROUTES =================

app.get('/api/complaints', (req, res) => {
  const { residentId, category, status } = req.query;
  let complaints = readJSON(getComplaintsPath());

  // Attach overdue dynamically
  complaints = complaints.map(c => ({
    ...c,
    overdue: checkOverdue(c.createdAt, c.status)
  }));

  // Filters
  if (residentId) {
    complaints = complaints.filter(c => c.residentId === residentId);
  }
  if (category) {
    complaints = complaints.filter(c => c.category === category);
  }
  if (status) {
    if (status === 'Overdue') {
      complaints = complaints.filter(c => c.overdue === true);
    } else {
      complaints = complaints.filter(c => c.status === status);
    }
  }

  // Newest first
  complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json(complaints);
});

app.get('/api/complaints/:id', (req, res) => {
  const { id } = req.params;
  const complaints = readJSON(getComplaintsPath());
  const complaint = complaints.find(c => c.id === id);

  if (!complaint) {
    return res.status(404).json({ message: 'Complaint not found' });
  }

  const detailedComplaint = {
    ...complaint,
    overdue: checkOverdue(complaint.createdAt, complaint.status)
  };

  res.json(detailedComplaint);
});

app.post('/api/complaints', upload.single('photo'), (req, res) => {
  const { residentId, residentName, unit, category, description } = req.body;

  if (!residentId || !residentName || !category || !description) {
    return res.status(400).json({ message: 'Missing required complaint fields' });
  }

  const complaints = readJSON(getComplaintsPath());
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const timestamp = new Date().toISOString();

  const newComplaint = {
    id: `comp_${Date.now()}`,
    residentId,
    residentName,
    unit: unit || 'Unknown Unit',
    category,
    description,
    imageUrl,
    priority: 'Medium', // default priority
    status: 'Open',     // initial status
    createdAt: timestamp,
    updatedAt: timestamp,
    history: [
      {
        status: 'Open',
        priority: 'Medium',
        updatedBy: residentName,
        note: 'Complaint registered by resident.',
        timestamp
      }
    ]
  };

  complaints.push(newComplaint);
  writeJSON(getComplaintsPath(), complaints);

  // Simulate Email Notification
  console.log(`\n=================== SIMULATED EMAIL ===================`);
  console.log(`To: admin@test.com`);
  console.log(`Subject: New Complaint Registered - ${category}`);
  console.log(`Body: Resident ${residentName} (${unit}) has filed a new ${category} complaint.`);
  console.log(`Description: ${description}`);
  console.log(`=======================================================\n`);

  res.status(201).json(newComplaint);
});

app.put('/api/complaints/:id', (req, res) => {
  const { id } = req.params;
  const { status, priority, note } = req.body;

  const complaints = readJSON(getComplaintsPath());
  const complaintIdx = complaints.findIndex(c => c.id === id);

  if (complaintIdx === -1) {
    return res.status(404).json({ message: 'Complaint not found' });
  }

  const complaint = complaints[complaintIdx];
  const oldStatus = complaint.status;
  const oldPriority = complaint.priority;

  const updatedStatus = status || oldStatus;
  const updatedPriority = priority || oldPriority;
  const timestamp = new Date().toISOString();

  // Update complaint properties
  complaint.status = updatedStatus;
  complaint.priority = updatedPriority;
  complaint.updatedAt = timestamp;

  // Add history record
  complaint.history.push({
    status: updatedStatus,
    priority: updatedPriority,
    updatedBy: 'Admin',
    note: note || `Complaint updated by Admin. Status: ${updatedStatus}, Priority: ${updatedPriority}.`,
    timestamp
  });

  complaints[complaintIdx] = complaint;
  writeJSON(getComplaintsPath(), complaints);

  // Fetch resident email (in real apps, query users db; we can fetch email if matching residentId)
  const users = readJSON(getUsersPath());
  const resident = users.find(u => u.id === complaint.residentId) || { email: 'resident@test.com' };

  // Simulate Email Notification
  console.log(`\n=================== SIMULATED EMAIL ===================`);
  console.log(`To: ${resident.email}`);
  console.log(`Subject: Update on Complaint #${complaint.id}`);
  console.log(`Body: Hello ${complaint.residentName},\nYour complaint regarding "${complaint.category}" has been updated.`);
  console.log(`New Status: ${updatedStatus}`);
  console.log(`New Priority: ${updatedPriority}`);
  console.log(`Admin Note: ${note || 'No note added.'}`);
  console.log(`=======================================================\n`);

  res.json({
    ...complaint,
    overdue: checkOverdue(complaint.createdAt, complaint.status)
  });
});

app.listen(PORT, () => {
  console.log(`Society Maintenance Tracker server running on port ${PORT}`);
});

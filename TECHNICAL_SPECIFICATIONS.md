# EventVista - Complete Technical Specifications
## Visual Analytics for College Event Management

---

## 📋 Executive Summary

**EventVista** is a full-stack web application for managing college events with real-time analytics, role-based access control, and advanced data visualization. Built with modern web technologies, it provides a complete event lifecycle management system from creation to analytics.

---

## 🏗️ System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                           │
│  React 18 + Vite + Tailwind CSS (Port 3000)                │
└─────────────────────────────────────────────────────────────┘
                          ↕ HTTP/WebSocket
                     (Axios + Socket.io)
┌─────────────────────────────────────────────────────────────┐
│                      API LAYER                              │
│  Node.js + Express.js REST API (Port 5000)                 │
│  - Authentication & Authorization                          │
│  - Event Management                                        │
│  - Real-time Notifications                                │
└─────────────────────────────────────────────────────────────┘
                          ↕ Mongoose ODM
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                             │
│  MongoDB NoSQL Database (Port 27017)                        │
│  - Collections: Users, Events, Registrations, Notifications│
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 FRONTEND TECHNOLOGY STACK

### Core Framework & Build
| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2.0 | UI library with hooks and functional components |
| **Vite** | 4.4.9 | Lightning-fast build tool and dev server |
| **JavaScript (ES6+)** | - | Async/await, arrow functions, destructuring |

### Styling & UI
| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | 3.3.3 | Utility-first CSS framework |
| **PostCSS** | 8.4.29 | CSS processing and transformation |
| **Autoprefixer** | 10.4.15 | Automatic vendor prefixes |
| **Lucide Icons** | 1.7.0 | Beautiful icon library |

### State Management & HTTP
| Technology | Version | Purpose |
|------------|---------|---------|
| **React Router DOM** | 6.16.0 | Client-side routing and navigation |
| **Axios** | 1.5.0 | Promise-based HTTP client for API calls |
| **Context API** | Built-in | Global state (Auth, Theme) without Redux |

### Data Visualization
| Technology | Version | Purpose |
|------------|---------|---------|
| **Chart.js** | 4.4.0 | Canvas-based charting library |
| **react-chartjs-2** | 5.2.0 | React wrapper for Chart.js |
| **date-fns** | 2.30.0 | Date manipulation and formatting |

### Real-time Communication
| Technology | Version | Purpose |
|------------|---------|---------|
| **Socket.io Client** | 4.6.1 | WebSocket client for real-time notifications |

### Notifications & Toast
| Technology | Version | Purpose |
|------------|---------|---------|
| **react-hot-toast** | 2.4.1 | Toast notifications without external dependencies |

---

## 🔙 BACKEND TECHNOLOGY STACK

### Runtime & Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 14+ | JavaScript runtime environment |
| **Express.js** | 4.18.2 | Minimal and flexible web framework |
| **nodemon** | 3.0.1 | Auto-restart server during development |

### Database & ODM
| Technology | Version | Purpose |
|------------|---------|---------|
| **MongoDB** | 5+ | Document-oriented NoSQL database |
| **Mongoose** | 7.5.0 | ODM (Object Document Mapper) for MongoDB |

### Authentication & Security
| Technology | Version | Purpose |
|------------|---------|---------|
| **jsonwebtoken (JWT)** | 9.0.2 | Token-based authentication |
| **bcryptjs** | 2.4.3 | Password hashing with salt rounds |
| **CORS** | 2.8.5 | Cross-Origin Resource Sharing middleware |
| **dotenv** | 16.3.1 | Environment variable management |

### Input Validation & Data Processing
| Technology | Version | Purpose |
|------------|---------|---------|
| **express-validator** | 7.0.1 | Middleware for input validation |
| **multer** | 1.4.5-lts.1 | File upload handling middleware |
| **uuid** | 9.0.0 | Unique identifier generation |

### Advanced Features
| Technology | Version | Purpose |
|------------|---------|---------|
| **Socket.io** | 4.6.1 | WebSocket library for real-time communication |
| **QRCode** | 1.5.3 | QR code generation for attendance |

---

## 💾 DATABASE SCHEMA & MODELS

### 1. User Model
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (unique, required),
  contactNumber: String (required),
  password: String (hashed with bcryptjs - 12 rounds),
  role: Enum ['admin', 'student'],
  registerNumber: String (sparse unique - only for students),
  department: Enum ['CSE', 'IT', 'AIDS', 'ECE', 'MECH', 'CIVIL', 'EEE', 'MBA', 'MCA'],
  isBlocked: Boolean (default: false),
  lastLogin: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### 2. Event Model
```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String (required),
  eventType: Enum ['technical', 'cultural', 'workshop', 'seminar', 'hackathon', 'sports'],
  department: Enum ['CSE', 'IT', 'AIDS', 'ECE', 'MECH', 'CIVIL', 'EEE', 'MBA', 'MCA', 'All'],
  date: Date (required),
  time: String (required),
  venue: String (required),
  maxParticipants: Number (required, min: 1),
  registrationDeadline: Date (required),
  posterImage: String (file path),
  gallery: [String] (array of image paths),
  status: Enum ['pending', 'approved', 'rejected', 'suspended', 'completed'],
  createdBy: ObjectId (Reference to User),
  approvedBy: ObjectId (Reference to User - Admin),
  rejectionReason: String,
  qrCode: String (generated with QRCode library),
  registeredCount: Number (default: 0),
  totalRating: Number (default: 0),
  ratingCount: Number (default: 0),
  averageRating: Virtual (calculated as totalRating/ratingCount),
  availableSeats: Virtual (calculated as maxParticipants - registeredCount),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### 3. Registration Model
```javascript
{
  _id: ObjectId,
  event: ObjectId (Reference to Event),
  student: ObjectId (Reference to User),
  contactNumber: String,
  yearOfStudy: String (Enum ['1', '2', '3', '4', 'PG']),
  additionalInfo: String,
  attendanceStatus: Enum ['registered', 'attended', 'absent'],
  qrCode: String (generated for event entry),
  rating: Number (1-5),
  review: String,
  registeredAt: Date (default: now),
  createdAt: Date (auto),
  updatedAt: Date (auto),
  Index: Unique on (event, student) - prevents duplicate registrations
}
```

### 4. Notification Model
```javascript
{
  _id: ObjectId,
  recipient: ObjectId (Reference to User),
  sender: ObjectId (Reference to User),
  type: String ['new_event', 'event_approved', 'event_rejected', 'new_registration'],
  title: String,
  message: String,
  relatedEvent: ObjectId (Reference to Event),
  isRead: Boolean (default: false),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### 5. ActivityLog Model
```javascript
{
  _id: ObjectId,
  admin: ObjectId (Reference to User),
  action: String ['create', 'edit', 'delete', 'approve', 'reject', 'block_user'],
  targetType: String ['event', 'user', 'registration'],
  targetId: ObjectId,
  targetName: String,
  ipAddress: String,
  createdAt: Date (auto)
}
```

---

## 🔐 SECURITY FEATURES

### Authentication Flow
1. **Password Hashing**: bcryptjs with 12 salt rounds
   - Never stores plain text passwords
   - One-way hashing prevents reverse engineering
   - Salt prevents rainbow table attacks

2. **JWT Token System**
   - Tokens expire after 7 days
   - Stored in localStorage (client-side)
   - Sent in `Authorization: Bearer <token>` header
   - Verified at backend middleware level

3. **Protected Routes**
   - Backend: All sensitive endpoints require `protect` middleware
   - Frontend: ProtectedRoute component checks authentication
   - Role-based access (admin-only, student-only endpoints)

### Middleware Security
```
Request Flow:
┌─────────┐
│ Request │
└────┬────┘
     │
     ▼
┌──────────────────────┐
│ CORS Middleware      │ ← Prevents unauthorized cross-origin access
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│ Body Parser          │ ← Parses JSON, handles large payloads safely
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│ Authentication       │ ← Verifies JWT token
│ Middleware           │
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│ Authorization        │ ← Checks user role (admin/student)
│ Middleware           │
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│ Validation           │ ← express-validator checks input
│ Middleware           │
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│ Controller           │ ← Business logic
└────┬─────────────────┘
     │
     ▼
┌──────────────────────┐
│ Response             │
└──────────────────────┘
```

### Input Validation
- **express-validator**: Validates email format, password length, required fields
- **Server-side validation**: Prevents invalid data from reaching database
- **Type checking**: Mongoose schema enforces data types
- **Enumeration**: Restricted values (roles, departments, event types)

### Data Protection
- **Sensitive fields excluded**: Password, reset tokens never sent to client
- **Selective field population**: Populate only necessary user information
- **Rate limiting**: Can be implemented with express-rate-limit
- **SQL/NoSQL Injection Prevention**: Mongoose parameterized queries

---

## 🔌 API ARCHITECTURE

### RESTful API Design
- Standard HTTP methods: GET, POST, PUT, DELETE
- Consistent URL structure: `/api/{resource}`
- Proper status codes (200, 201, 400, 401, 403, 404, 500)
- JSON request/response format

### Core API Endpoints

#### Authentication Endpoints
```
POST /api/auth/register/student
  - Body: { name, email, contactNumber, password, registerNumber, department }
  - Response: { token, user }

POST /api/auth/register/admin
  - Body: { name, email, contactNumber, password, adminCode }
  - Response: { token, user }

POST /api/auth/login
  - Body: { email, password, role }
  - Response: { token, user }

GET /api/auth/me (Protected)
  - Returns: Current logged-in user details

POST /api/auth/forgot-password
  - Body: { email }
  - Response: Reset token sent to email
```

#### Event Management Endpoints
```
POST /api/events (Protected)
  - Body: Event data (title, description, eventType, etc.)
  - Response: Created event object

GET /api/events
  - Query: ?page=1&limit=12&department=CSE&eventType=technical
  - Response: Paginated events list

GET /api/events/:id
  - Response: Single event with populated references

GET /api/events/stats (Protected)
  - Response: Analytics aggregation data

PUT /api/events/:id (Protected)
  - Authorization: Only event creator or admin

DELETE /api/events/:id (Protected)

PUT /api/events/:id/approval (Admin Only)
  - Body: { approved: boolean, rejectionReason?: string }
```

#### Registration Endpoints
```
POST /api/registrations/register/:eventId (Protected)
  - Body: { contactNumber, yearOfStudy, additionalInfo }
  - Validation: Checks event status, deadline, capacity

GET /api/registrations/my-registrations (Protected)
  - Returns: User's all registrations

DELETE /api/registrations/:eventId (Protected)
  - Cancels registration and decrements count
```

#### Notification Endpoints
```
GET /api/notifications (Protected)
PUT /api/notifications/:id/read (Protected)
PUT /api/notifications/mark-all-read (Protected)
```

### Error Handling
```javascript
Response Format:
Success: { message: "...", data/event/user: {...} }
Error: { message: "...", error: "..." }
Status Codes:
- 200: OK
- 201: Created
- 400: Bad Request (validation errors)
- 401: Unauthorized (no token)
- 403: Forbidden (access denied)
- 404: Not Found
- 500: Server Error
```

---

## 📊 DATA ANALYTICS & AGGREGATION

### Analytics Pipeline (MongoDB Aggregation Framework)
```javascript
// Example: Events by Department
db.events.aggregate([
  { $match: { status: 'approved' } },
  { $group: { 
      _id: '$department', 
      count: { $sum: 1 } 
    }
  },
  { $sort: { count: -1 } }
])

// Events Over Time (Monthly)
db.events.aggregate([
  { $group: {
      _id: { 
        $dateToString: { format: '%Y-%m', date: '$date' } 
      },
      count: { $sum: 1 }
    }
  },
  { $sort: { _id: 1 } }
])

// Event Types Distribution (Pie Chart)
db.events.aggregate([
  { $group: { 
      _id: '$eventType', 
      count: { $sum: 1 } 
    }
  }
])
```

### Frontend Visualization
- **Chart.js**: 
  - Bar Charts (Events by Department)
  - Pie/Doughnut Charts (Event Types)
  - Line Charts (Temporal trends)
- **Real-time updates**: Socket.io pushes new data
- **Responsive design**: Charts adapt to viewport

---

## 🔄 DATA FLOW & COMMUNICATION

### Frontend-Backend Communication

#### Request Interceptor (Axios)
```javascript
// Automatically adds JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

#### Response Interceptor
```javascript
// Handles 401 responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### Real-time Communication (Socket.io)

#### WebSocket Events
```javascript
// Backend emits:
socket.emit('notification', { type: 'new_event', message: '...' })
socket.emit('new_registration', { eventId, studentName })

// Frontend listens:
socket.on('notification', (data) => { handleNotification(data) })
socket.on('new_registration', (data) => { updateRegistrationCount(data) })
```

---

## 🎯 KEY ALGORITHMS & IMPLEMENTATIONS

### 1. Password Security Algorithm
```
Input: Plain text password
  ↓
bcryptjs.hash(password, 12)
  - Generate random salt
  - Hash password 12 iterations
  ↓
Output: Hashed password (stored in DB)

On Login:
Input: Entered password
  ↓
bcryptjs.compare(enteredPassword, storedHash)
  - Return boolean
  ↓
Output: True/False
```

### 2. JWT Token Generation
```
Input: User ID, Role
  ↓
jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '7d' })
  ↓
Output: Encoded token
```

### 3. Pagination Algorithm
```javascript
page = Math.max(parseInt(req.query.page || '1'), 1)
limit = Math.max(parseInt(req.query.limit || '12'), 1)
skip = (page - 1) * limit

Events = Event.find()
  .skip(skip)
  .limit(limit)
  .sort({ createdAt: -1 })
```

### 4. QR Code Generation
```javascript
qrData = JSON.stringify({ 
  eventId, 
  studentId, 
  title, 
  name 
})
qrCode = await QRCode.toDataURL(qrData)
// Embedded in Registration record
// Used for attendance marking
```

### 5. Event Availability Check
```javascript
if (event.status !== 'approved') 
  → Error: Event not available
if (new Date() > event.registrationDeadline) 
  → Error: Deadline passed
if (event.registeredCount >= event.maxParticipants) 
  → Error: Event full
if (Registration exists for user) 
  → Error: Already registered
```

### 6. Role-Based Access Control (RBAC)
```javascript
protect middleware:
  - Verify JWT token
  - Get user from database
  - Attach to req.user
  
adminOnly middleware:
  - Check req.user.role === 'admin'
  - Allow or deny
  
studentOnly middleware:
  - Check req.user.role === 'student'
  - Allow or deny
```

---

## 🛠️ Development & Deployment

### Development Environment
```bash
Backend:
- npm run dev         # Start with nodemon (auto-reload)
- npm run seed        # Populate database with sample data

Frontend:
- npm run dev         # Start Vite dev server (port 3000)
- npm run build       # Production build
```

### Environment Variables (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eventvista
JWT_SECRET=eventvista_super_secure_jwt_secret_2024_change_in_production
NODE_ENV=development
CLIENT_URL=http://localhost:3000
ADMIN_REGISTRATION_CODE=EVENTVISTA_ADMIN_2024
UPLOAD_PATH=./uploads
```

### Deployment Considerations
- **Frontend**: Deploy to Vercel, Netlify, or AWS S3
- **Backend**: Deploy to Heroku, AWS EC2, or DigitalOcean
- **Database**: MongoDB Atlas (cloud) for production
- **Environment**: Separate .env for dev/prod
- **CORS**: Update CLIENT_URL for production domain
- **JWT_SECRET**: Use strong, unique secret in production

---

## 📈 Performance Optimizations

1. **Database Indexing**
   - Unique index on (event, student) in Registration
   - Indexes on frequently queried fields

2. **Query Optimization**
   - Pagination implemented (12 items per page)
   - Select specific fields instead of all
   - Populate only required references

3. **Caching**
   - Socket.io namespace rooms (admin_room, user_*)
   - Browser localStorage for user data

4. **Image Optimization**
   - Multer file size limits (5MB default)
   - File type validation

---

## 🔍 Testing & Quality

### Validation Levels
1. **Client-side**: React form validation
2. **Middleware**: express-validator
3. **Schema**: Mongoose schema validation
4. **Business Logic**: Controller-level checks

### Example Validation Chain
```
Input → React validation 
      → Axios interceptor 
      → Express middleware validation
      → Mongoose schema check
      → Controller business logic
      → Database persistence
```

---

## 📊 Database Metrics

| Metric | Value |
|--------|-------|
| Collections | 5 (Users, Events, Registrations, Notifications, ActivityLogs) |
| Indexes | Unique on (event, student), Email unique, etc. |
| Document Size | ~2-5KB average per event |
| Query Time | <100ms average |
| Connections | Single connection pool per process |

---

## 🎓 Learning Resources Implemented

| Concept | Implementation |
|---------|-----------------|
| **Authentication** | JWT + bcryptjs |
| **Authorization** | Role-based middleware |
| **Real-time Updates** | Socket.io WebSockets |
| **Data Visualization** | Chart.js aggregation |
| **File Upload** | Multer middleware |
| **QR Codes** | QRCode library |
| **State Management** | React Context API |
| **API Design** | RESTful endpoints |
| **Input Validation** | express-validator |
| **Error Handling** | Custom error responses |

---

## 📊 Sample Data Schema

After `npm run seed`, you get:
- **1 Admin User**: admin@eventvista.edu / Admin@123
- **10 Student Users**: student1-10@college.edu / Student@123
- **10 Sample Events**: Across 6 departments, 6 event types
- **40+ Registrations**: Cross-linked events and students
- **Full Notification Logs**: Event approvals and registrations

---

## 🚀 Key Features Architecture

| Feature | Technology | Algorithm |
|---------|-----------|-----------|
| **Authentication** | JWT + bcryptjs | Token signing & verification |
| **Event Approval** | Status enum | Admin workflow |
| **Attendance** | QR Code + Socket.io | Real-time marking |
| **Analytics** | MongoDB Aggregation | Pipeline queries |
| **Notifications** | Socket.io + Mongoose refs | Real-time broadcasting |
| **Leaderboard** | Aggregation + Sorting | Department ranking |
| **Search** | Regex queries | Case-insensitive text search |
| **Pagination** | Skip + Limit | Database level pagination |

---

## 📝 PRODUCTION CHECKLIST

- [ ] Replace JWT_SECRET with strong random string
- [ ] Use MongoDB Atlas for cloud database
- [ ] Enable HTTPS/SSL
- [ ] Set NODE_ENV=production
- [ ] Implement rate limiting
- [ ] Add request logging/monitoring
- [ ] Enable database backups
- [ ] Set up error tracking (Sentry)
- [ ] Implement email notifications
- [ ] Add analytics (Google Analytics)
- [ ] Set up CI/CD pipeline
- [ ] Enable CORS only for frontend domain
- [ ] Add input sanitization
- [ ] Enable database encryption

---

## 📞 Support & Deployment

**GitHub Repository**: [EventVista](https://github.com/)  
**Documentation**: See README.md, QUICKSTART.md  
**API Base URL (Dev)**: http://localhost:5000  
**Frontend URL (Dev)**: http://localhost:3000

---

**Version**: 2.0.0  
**License**: MIT  
**Last Updated**: May 2026

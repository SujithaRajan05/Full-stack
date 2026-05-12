# EventVista - System Architecture

## 🏗️ Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         EVENTVISTA                              │
│              Visual Analytics for College Events                │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐         ┌──────────────────────────┐
│       FRONTEND           │         │        BACKEND           │
│    (React + Vite)        │◄───────►│   (Node.js + Express)    │
│   Port: 3000             │  HTTP   │      Port: 5000          │
└──────────────────────────┘         └──────────────────────────┘
                                              │
                                              │ Mongoose
                                              ▼
                                     ┌──────────────────┐
                                     │    MongoDB       │
                                     │  Port: 27017     │
                                     └──────────────────┘
```

## 📊 Data Flow

```
User Browser
    │
    │ 1. Login Request
    ▼
┌─────────────────┐
│  Login Page     │
│  (React)        │
└─────────────────┘
    │
    │ 2. POST /api/auth/login
    ▼
┌─────────────────┐
│  Auth Service   │
│  (Axios)        │
└─────────────────┘
    │
    │ 3. HTTP Request
    ▼
┌─────────────────┐
│  Express API    │
│  Auth Routes    │
└─────────────────┘
    │
    │ 4. Validate & Query
    ▼
┌─────────────────┐
│  MongoDB        │
│  Users Coll.    │
└─────────────────┘
    │
    │ 5. User Data + JWT Token
    ▼
┌─────────────────┐
│  Dashboard      │
│  (React)        │
└─────────────────┘
    │
    │ 6. GET /api/events/stats
    ▼
┌─────────────────┐
│  Event Service  │
└─────────────────┘
    │
    │ 7. Aggregation Query
    ▼
┌─────────────────┐
│  MongoDB        │
│  Events Coll.   │
└─────────────────┘
    │
    │ 8. Analytics Data
    ▼
┌─────────────────┐
│  Chart.js       │
│  Visualizations │
└─────────────────┘
```

## 🗂️ Component Hierarchy

```
App.jsx (Router)
│
├── Login.jsx (/)
│   └── authService.login()
│
├── Dashboard.jsx (/dashboard) [Protected]
│   ├── Navbar
│   │   └── authService.logout()
│   ├── StatCard (x3)
│   │   ├── Total Events
│   │   ├── Total Participants
│   │   └── Total Attendance
│   └── Charts
│       ├── Bar Chart (Events by Dept)
│       ├── Pie Chart (Event Types)
│       └── Line Chart (Events Over Time)
│
└── AddEvent.jsx (/add-event) [Protected]
    ├── Navbar
    └── Event Form
        └── eventService.createEvent()
```

## 🔐 Authentication Flow

```
┌──────────────┐
│   Register   │
└──────┬───────┘
       │
       ▼
┌──────────────────────────┐
│  Hash Password (bcrypt)  │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│   Save to MongoDB        │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  Generate JWT Token      │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  Return Token to Client  │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Store in localStorage    │
└──────────────────────────┘

Protected Route Request:
┌──────────────────────────┐
│  Get Token from Storage  │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  Add to Request Header   │
│  Authorization: Bearer   │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│  JWT Middleware Verify   │
└──────┬───────────────────┘
       │
       ├─ Valid ──────────► Allow Access
       │
       └─ Invalid ────────► 401 Unauthorized
```

## 📁 Backend Structure

```
backend/
│
├── server.js ──────────────► Express App Entry Point
│   ├── Middleware Setup
│   ├── Route Registration
│   └── Error Handling
│
├── config/
│   └── db.js ──────────────► MongoDB Connection
│
├── models/
│   ├── User.js ────────────► User Schema & Methods
│   │   ├── name, email, password, role
│   │   ├── comparePassword()
│   │   └── generateToken()
│   │
│   └── Event.js ───────────► Event Schema
│       └── eventName, type, dept, date, participants
│
├── controllers/
│   ├── authController.js ──► Auth Business Logic
│   │   ├── register()
│   │   └── login()
│   │
│   └── eventController.js ─► Event Business Logic
│       ├── createEvent()
│       ├── getAllEvents()
│       └── getEventStats()
│
├── routes/
│   ├── authRoutes.js ──────► Auth Endpoints
│   │   ├── POST /register
│   │   └── POST /login
│   │
│   └── eventRoutes.js ─────► Event Endpoints
│       ├── POST /events
│       ├── GET /events
│       └── GET /events/stats
│
└── middleware/
    └── auth.js ────────────► JWT Verification
```

## 🎨 Frontend Structure

```
frontend/src/
│
├── main.jsx ───────────────► App Entry Point
│   └── Renders App.jsx
│
├── App.jsx ────────────────► Router Configuration
│   ├── Route: / → Login
│   ├── Route: /dashboard → Dashboard (Protected)
│   └── Route: /add-event → AddEvent (Protected)
│
├── pages/
│   ├── Login.jsx ──────────► Login/Register UI
│   │   ├── Toggle Login/Register
│   │   ├── Form Validation
│   │   └── Auth API Calls
│   │
│   ├── Dashboard.jsx ──────► Analytics Dashboard
│   │   ├── Fetch Stats
│   │   ├── Display Cards
│   │   └── Render Charts
│   │
│   └── AddEvent.jsx ───────► Event Creation Form
│       ├── Form Inputs
│       ├── Validation
│       └── Submit to API
│
├── components/
│   ├── Navbar.jsx ─────────► Navigation Bar
│   │   ├── Logo
│   │   ├── Nav Links
│   │   ├── User Info
│   │   └── Logout Button
│   │
│   └── StatCard.jsx ───────► Statistic Display Card
│       ├── Title
│       ├── Value
│       └── Icon
│
└── services/
    ├── api.js ─────────────► Axios Configuration
    │   ├── Base URL
    │   ├── Request Interceptor (Add Token)
    │   └── Response Interceptor (Handle 401)
    │
    ├── authService.js ─────► Auth API Functions
    │   ├── login()
    │   ├── register()
    │   ├── logout()
    │   └── getCurrentUser()
    │
    └── eventService.js ────► Event API Functions
        ├── createEvent()
        ├── getAllEvents()
        └── getEventStats()
```

## 🔄 API Request/Response Flow

### Create Event Example

```
Frontend                    Backend                     Database
────────                    ───────                     ────────

User fills form
    │
    ▼
Validate inputs
    │
    ▼
eventService.createEvent()
    │
    │ POST /api/events
    │ Headers: { Authorization: Bearer <token> }
    │ Body: { eventName, eventType, ... }
    ├──────────────────────►
                            auth middleware
                                │
                                ▼
                            Verify JWT
                                │
                                ▼
                            eventController.createEvent()
                                │
                                ▼
                            Validate request body
                                │
                                ▼
                            Create Event instance
                                │
                                │ event.save()
                                ├──────────────────►
                                                    Insert document
                                                        │
                                ◄───────────────────────┘
                                │
                                ▼
                            Return response
                                │ { message, event }
    ◄───────────────────────────┤
    │
    ▼
Update UI
Show success message
Redirect to dashboard
```

## 📊 Database Schema

```
┌─────────────────────────────────────────┐
│              USERS COLLECTION           │
├─────────────────────────────────────────┤
│ _id: ObjectId                           │
│ name: String                            │
│ email: String (unique, indexed)         │
│ password: String (hashed)               │
│ role: String (admin | organizer)        │
│ createdAt: Date                         │
│ updatedAt: Date                         │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│            EVENTS COLLECTION            │
├─────────────────────────────────────────┤
│ _id: ObjectId                           │
│ eventName: String                       │
│ eventType: String (enum)                │
│   - technical                           │
│   - cultural                            │
│   - sports                              │
│   - workshop                            │
│ department: String                      │
│ date: Date                              │
│ totalParticipants: Number               │
│ attendanceCount: Number                 │
│ createdBy: ObjectId (ref: User)         │
│ createdAt: Date                         │
│ updatedAt: Date                         │
└─────────────────────────────────────────┘
```

## 🎯 Analytics Aggregation Pipeline

```
GET /api/events/stats

MongoDB Aggregation Pipelines:

1. Total Participants & Attendance:
   ┌──────────────────────────────┐
   │ $group: {                    │
   │   _id: null,                 │
   │   totalParticipants: $sum,   │
   │   totalAttendance: $sum      │
   │ }                            │
   └──────────────────────────────┘

2. Events by Department:
   ┌──────────────────────────────┐
   │ $group: {                    │
   │   _id: "$department",        │
   │   count: { $sum: 1 }         │
   │ }                            │
   │ $sort: { count: -1 }         │
   └──────────────────────────────┘

3. Events by Type:
   ┌──────────────────────────────┐
   │ $group: {                    │
   │   _id: "$eventType",         │
   │   count: { $sum: 1 }         │
   │ }                            │
   └──────────────────────────────┘

4. Events Over Time:
   ┌──────────────────────────────┐
   │ $group: {                    │
   │   _id: {                     │
   │     year: { $year: "$date" },│
   │     month: { $month: "$date"}│
   │   },                         │
   │   count: { $sum: 1 }         │
   │ }                            │
   │ $sort: { _id: 1 }            │
   └──────────────────────────────┘
```

## 🎨 UI Component Tree

```
Browser Window
│
└── React App
    │
    ├── Router
    │   │
    │   ├── Route: /
    │   │   └── Login Page
    │   │       ├── Header (EventVista Logo)
    │   │       ├── Tab Toggle (Login/Register)
    │   │       ├── Form
    │   │       │   ├── Email Input
    │   │       │   ├── Password Input
    │   │       │   ├── Name Input (Register only)
    │   │       │   ├── Role Select (Register only)
    │   │       │   └── Submit Button
    │   │       └── Demo Credentials Display
    │   │
    │   ├── Route: /dashboard (Protected)
    │   │   ├── Navbar
    │   │   │   ├── Logo
    │   │   │   ├── Dashboard Link
    │   │   │   ├── Add Event Link
    │   │   │   ├── User Name & Role
    │   │   │   └── Logout Button
    │   │   │
    │   │   ├── Page Title
    │   │   │
    │   │   ├── Stats Grid (3 columns)
    │   │   │   ├── StatCard: Total Events
    │   │   │   ├── StatCard: Total Participants
    │   │   │   └── StatCard: Total Attendance
    │   │   │
    │   │   └── Charts Grid (2 columns)
    │   │       ├── Bar Chart Card
    │   │       │   ├── Title
    │   │       │   └── Chart.js Bar Chart
    │   │       │
    │   │       ├── Pie Chart Card
    │   │       │   ├── Title
    │   │       │   └── Chart.js Pie Chart
    │   │       │
    │   │       └── Line Chart Card (full width)
    │   │           ├── Title
    │   │           └── Chart.js Line Chart
    │   │
    │   └── Route: /add-event (Protected)
    │       ├── Navbar (same as above)
    │       │
    │       ├── Page Title
    │       │
    │       └── Form Card
    │           ├── Event Name Input
    │           ├── Event Type Select
    │           ├── Department Input
    │           ├── Date Picker
    │           ├── Total Participants Input
    │           ├── Attendance Count Input
    │           ├── Create Button
    │           └── Cancel Button
    │
    └── Global Styles (Tailwind CSS)
```

## 🔒 Security Layers

```
┌─────────────────────────────────────────────────────┐
│                  Security Layers                    │
├─────────────────────────────────────────────────────┤
│                                                     │
│  1. Frontend Protection                             │
│     ├── Protected Routes (React Router)             │
│     ├── Token Check in localStorage                 │
│     └── Auto-redirect if no token                   │
│                                                     │
│  2. Network Security                                │
│     ├── CORS Configuration                          │
│     ├── HTTPS (in production)                       │
│     └── Token in Authorization Header               │
│                                                     │
│  3. Backend Authentication                          │
│     ├── JWT Middleware                              │
│     ├── Token Verification                          │
│     └── User Validation                             │
│                                                     │
│  4. Data Validation                                 │
│     ├── express-validator                           │
│     ├── Mongoose Schema Validation                  │
│     └── Input Sanitization                          │
│                                                     │
│  5. Password Security                               │
│     ├── bcryptjs Hashing (10 rounds)                │
│     ├── Never store plain passwords                 │
│     └── Password comparison on login                │
│                                                     │
│  6. Database Security                               │
│     ├── MongoDB Authentication (production)         │
│     ├── Connection String in .env                   │
│     └── Indexed unique fields                       │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

This architecture ensures a scalable, secure, and maintainable application! 🏗️✨

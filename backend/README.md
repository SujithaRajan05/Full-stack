# EventVista Backend

Backend API for EventVista - Visual Analytics for College Events

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Create a `.env` file in the backend directory with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eventvista
JWT_SECRET=your_jwt_secret_key_change_in_production
NODE_ENV=development
```

3. Start MongoDB:
```bash
# If using local MongoDB
mongod
```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Seed Database
```bash
npm run seed
```

This will create:
- Admin user: admin@college.edu / admin123
- Organizer user: organizer@college.edu / organizer123
- 8 sample events

## API Endpoints

### Authentication

**POST /api/auth/register**
- Register a new user
- Body: `{ name, email, password, role }`
- Returns: `{ token, user }`

**POST /api/auth/login**
- Login user
- Body: `{ email, password }`
- Returns: `{ token, user }`

### Events (Protected Routes)

**POST /api/events**
- Create a new event
- Headers: `Authorization: Bearer <token>`
- Body: `{ eventName, eventType, department, date, totalParticipants, attendanceCount }`
- Returns: `{ message, event }`

**GET /api/events**
- Get all events
- Headers: `Authorization: Bearer <token>`
- Returns: `{ count, events }`

**GET /api/events/stats**
- Get event statistics and analytics
- Headers: `Authorization: Bearer <token>`
- Returns: `{ totalEvents, totalParticipants, totalAttendance, eventsByDepartment, eventsByType, eventsOverTime }`

## Project Structure

```
backend/
├── config/
│   └── db.js              # MongoDB connection
├── controllers/
│   ├── authController.js  # Authentication logic
│   └── eventController.js # Event CRUD and analytics
├── middleware/
│   └── auth.js            # JWT authentication middleware
├── models/
│   ├── User.js            # User model
│   └── Event.js           # Event model
├── routes/
│   ├── authRoutes.js      # Auth routes
│   └── eventRoutes.js     # Event routes
├── .env                   # Environment variables
├── server.js              # Express server setup
├── seed.js                # Database seeding script
└── package.json
```

## Models

### User Model
- name: String (required)
- email: String (required, unique)
- password: String (required, hashed)
- role: String (admin/organizer)

### Event Model
- eventName: String (required)
- eventType: String (technical/cultural/sports/workshop)
- department: String (required)
- date: Date (required)
- totalParticipants: Number (required)
- attendanceCount: Number (required)
- createdBy: ObjectId (User reference)

## Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Protected routes with middleware
- Input validation with express-validator
- CORS enabled

## Error Handling

All endpoints return appropriate HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 500: Server Error

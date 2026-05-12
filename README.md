# EventVista - Visual Analytics for College Events

A full-stack web application for managing, analyzing, and visualizing college event data including events conducted, departments involved, student participation, and attendance trends.

## 🚀 Features

### Backend
- RESTful API with Express.js
- MongoDB database with Mongoose ODM
- JWT-based authentication
- Role-based access (Admin & Organizer)
- Event CRUD operations
- Advanced analytics and aggregation
- Input validation and error handling

### Frontend
- Modern React.js UI with Vite
- Responsive design with Tailwind CSS
- Interactive data visualizations (Chart.js)
- Protected routes
- Real-time statistics dashboard
- Event management interface

## 📊 Analytics & Visualizations

- **Bar Chart**: Events per department
- **Pie Chart**: Event types distribution (Technical, Cultural, Sports, Workshop)
- **Line Chart**: Events over time (monthly trends)
- **Statistics Cards**: Total events, participants, and attendance

## 🛠️ Tech Stack

### Frontend
- React.js 18
- Vite
- Tailwind CSS
- Chart.js & react-chartjs-2
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- express-validator

## 📁 Project Structure

```
Vista/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── eventController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Event.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── eventRoutes.js
│   ├── .env
│   ├── server.js
│   ├── seed.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── StatCard.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── AddEvent.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   └── eventService.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
Create a `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eventvista
JWT_SECRET=your_jwt_secret_key_change_in_production
NODE_ENV=development
```

4. Start MongoDB (if using local):
```bash
mongod
```

5. Seed the database with sample data:
```bash
npm run seed
```

6. Start the backend server:
```bash
npm run dev
```

Backend will run on http://localhost:5000

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend will run on http://localhost:3000

## 🔐 Demo Credentials

After running the seed script, use these credentials:

**Admin Account:**
- Email: admin@college.edu
- Password: admin123

**Organizer Account:**
- Email: organizer@college.edu
- Password: organizer123

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Events (Protected)
- `POST /api/events` - Create new event
- `GET /api/events` - Get all events
- `GET /api/events/stats` - Get analytics data

## 🎨 UI Pages

1. **Login/Register Page** - Authentication with role selection
2. **Dashboard** - Analytics overview with charts and statistics
3. **Add Event** - Form to create new events

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected API routes
- HTTP-only token storage
- Input validation
- CORS configuration

## 📦 Database Models

### User Model
- name, email, password (hashed)
- role: admin | organizer
- timestamps

### Event Model
- eventName, eventType, department
- date, totalParticipants, attendanceCount
- createdBy (User reference)
- timestamps

## 🎯 Event Types

- Technical
- Cultural
- Sports
- Workshop

## 📈 Sample Data

The seed script creates 8 sample events across different:
- Departments (Computer Science, IT, Physical Education, Student Affairs)
- Event types (Technical, Cultural, Sports, Workshop)
- Time periods (January - May 2024)

## 🚀 Production Deployment

### Backend
1. Set production environment variables
2. Use a production MongoDB instance
3. Build: `npm start`
4. Deploy to services like Heroku, AWS, or DigitalOcean

### Frontend
1. Update API base URL in `src/services/api.js`
2. Build: `npm run build`
3. Deploy to Vercel, Netlify, or AWS S3

## 🤝 Contributing

This is a complete starter template. Feel free to:
- Add more event fields
- Implement update/delete operations
- Add more chart types
- Enhance UI/UX
- Add export functionality (PDF/Excel)

## 📝 License

MIT License

## 👨‍💻 Author

Senior Full-Stack Developer

---

**EventVista** - Making college event management visual and insightful! 📊🎓

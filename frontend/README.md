# EventVista Frontend

Frontend application for EventVista - Visual Analytics for College Events

## Tech Stack

- React.js 18
- Vite (Build tool)
- Tailwind CSS
- Chart.js with react-chartjs-2
- Axios
- React Router DOM

## Prerequisites

- Node.js (v14 or higher)
- Backend server running on http://localhost:5000

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode
```bash
npm run dev
```

The application will run on http://localhost:3000

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Features

### Authentication
- Login/Register with role selection (Admin/Organizer)
- JWT token-based authentication
- Protected routes
- Auto-redirect on token expiration

### Dashboard
- **Statistics Cards:**
  - Total Events
  - Total Participants
  - Total Attendance

- **Data Visualizations:**
  - Bar Chart: Events by Department
  - Pie Chart: Event Types Distribution
  - Line Chart: Events Over Time (Monthly)

### Add Event
- Form to create new events
- Input validation
- Success/Error feedback
- Auto-redirect to dashboard after creation

## Project Structure

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx        # Navigation bar
│   │   └── StatCard.jsx      # Statistics card component
│   ├── pages/
│   │   ├── Login.jsx         # Login/Register page
│   │   ├── Dashboard.jsx     # Analytics dashboard
│   │   └── AddEvent.jsx      # Add event form
│   ├── services/
│   │   ├── api.js            # Axios configuration
│   │   ├── authService.js    # Authentication API calls
│   │   └── eventService.js   # Event API calls
│   ├── App.jsx               # Main app component with routing
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles with Tailwind
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Pages

### Login Page (`/`)
- Toggle between Login and Register
- Form validation
- Demo credentials display
- Responsive design

### Dashboard Page (`/dashboard`)
- Protected route (requires authentication)
- Real-time statistics
- Interactive charts
- Responsive grid layout

### Add Event Page (`/add-event`)
- Protected route (requires authentication)
- Event creation form
- Field validation
- Success feedback

## Components

### Navbar
- Application branding
- Navigation links
- User information display
- Logout functionality

### StatCard
- Reusable statistics display
- Icon support
- Color customization
- Responsive design

## API Integration

All API calls are handled through service files:

- **authService.js**: Login, Register, Logout, Get Current User
- **eventService.js**: Create Event, Get All Events, Get Event Stats
- **api.js**: Axios instance with interceptors for token handling

## Styling

- Tailwind CSS for utility-first styling
- Gradient backgrounds
- Responsive design (mobile-first)
- Custom color scheme (blue and purple)
- Shadow and hover effects

## Demo Credentials

After running the backend seed script:

- **Admin**: admin@college.edu / admin123
- **Organizer**: organizer@college.edu / organizer123

## Environment Configuration

The frontend is configured to proxy API requests to the backend:
- Development: http://localhost:5000
- Configure in `vite.config.js` if backend runs on different port

## Charts Configuration

Using Chart.js with the following chart types:
- **Bar Chart**: Horizontal comparison of events by department
- **Pie Chart**: Proportional distribution of event types
- **Line Chart**: Temporal trend of events over months

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

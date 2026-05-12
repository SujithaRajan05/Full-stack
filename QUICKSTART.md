# EventVista - Quick Start Guide

## ⚡ Quick Setup (5 minutes)

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Windows (if MongoDB is installed as a service, it should already be running)
# Or start manually:
mongod

# Mac/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### Step 3: Seed Database
```bash
# Still in backend directory
npm run seed
```

You should see:
```
MongoDB connected
Users created
Events created

=== Seed Data Summary ===
Admin - Email: admin@college.edu, Password: admin123
Organizer - Email: organizer@college.edu, Password: organizer123
Total Events: 8
========================
```

### Step 4: Start Backend Server
```bash
npm run dev
```

You should see:
```
Server running on port 5000
MongoDB connected successfully
```

### Step 5: Install Frontend Dependencies
Open a NEW terminal window:
```bash
cd frontend
npm install
```

### Step 6: Start Frontend Server
```bash
npm run dev
```

You should see:
```
  VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

### Step 7: Open Application
Open your browser and go to: **http://localhost:3000**

### Step 8: Login
Use demo credentials:
- **Email**: admin@college.edu
- **Password**: admin123

## ✅ What You Should See

1. **Login Page** - Beautiful gradient background with login/register toggle
2. **Dashboard** - After login, you'll see:
   - 3 statistics cards (Total Events, Participants, Attendance)
   - Bar chart showing events by department
   - Pie chart showing event type distribution
   - Line chart showing events over time
3. **Add Event** - Click "Add Event" in navbar to create new events

## 🔧 Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is installed and running
- Check if MongoDB is running on default port 27017
- Update `MONGODB_URI` in backend/.env if using different port

### Port Already in Use
- Backend (5000): Change `PORT` in backend/.env
- Frontend (3000): Change port in frontend/vite.config.js

### Cannot Login
- Make sure you ran `npm run seed` in backend
- Check backend console for errors
- Verify MongoDB is connected

### Charts Not Showing
- Make sure backend is running
- Check browser console for errors
- Verify API calls are successful (Network tab)

## 📱 Test the Application

1. **Login** with admin credentials
2. **View Dashboard** - See 8 sample events visualized
3. **Add New Event**:
   - Click "Add Event" in navbar
   - Fill in the form
   - Submit
   - You'll be redirected to dashboard
   - New event will appear in charts
4. **Logout** - Click logout button in navbar

## 🎯 Next Steps

- Explore the code structure
- Modify the UI styling
- Add more features (edit, delete events)
- Customize charts
- Add more analytics

## 📞 Need Help?

Check the detailed README files:
- Main README: `/README.md`
- Backend README: `/backend/README.md`
- Frontend README: `/frontend/README.md`

---

Enjoy using EventVista! 🎉📊

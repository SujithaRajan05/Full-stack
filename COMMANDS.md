# EventVista - Commands Cheat Sheet

## 🚀 Quick Commands Reference

### Backend Commands

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Start development server (with nodemon)
npm run dev

# Start production server
npm start

# Seed database with sample data
npm run seed

# Clear and reseed database
npm run seed
```

### Frontend Commands

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### MongoDB Commands

```bash
# Start MongoDB (Windows - if not running as service)
mongod

# Start MongoDB (Mac with Homebrew)
brew services start mongodb-community

# Start MongoDB (Linux)
sudo systemctl start mongod

# Check MongoDB status (Linux)
sudo systemctl status mongod

# Stop MongoDB (Mac)
brew services stop mongodb-community

# Stop MongoDB (Linux)
sudo systemctl stop mongod

# Connect to MongoDB shell
mongosh
# or
mongo
```

### MongoDB Shell Commands

```bash
# Show all databases
show dbs

# Use eventvista database
use eventvista

# Show all collections
show collections

# Find all users
db.users.find()

# Find all events
db.events.find()

# Count events
db.events.countDocuments()

# Drop database (careful!)
db.dropDatabase()
```

## 🔧 Development Workflow

### First Time Setup
```bash
# 1. Backend setup
cd backend
npm install
npm run seed
npm run dev

# 2. Frontend setup (new terminal)
cd frontend
npm install
npm run dev

# 3. Open browser
# http://localhost:3000
```

### Daily Development
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Reset Database
```bash
cd backend
npm run seed
```

## 🐛 Troubleshooting Commands

### Check if ports are in use

**Windows:**
```bash
# Check port 5000 (backend)
netstat -ano | findstr :5000

# Check port 3000 (frontend)
netstat -ano | findstr :3000

# Kill process by PID
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
# Check port 5000
lsof -i :5000

# Check port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Clear npm cache
```bash
npm cache clean --force
```

### Reinstall dependencies
```bash
# Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

## 📦 Package Management

### Install new package
```bash
# Backend
cd backend
npm install <package-name>

# Frontend
cd frontend
npm install <package-name>
```

### Install dev dependency
```bash
npm install <package-name> --save-dev
```

### Update packages
```bash
# Check outdated packages
npm outdated

# Update all packages
npm update

# Update specific package
npm update <package-name>
```

## 🔍 Useful Development Commands

### Check Node/npm versions
```bash
node --version
npm --version
```

### View running processes
```bash
# Windows
tasklist

# Mac/Linux
ps aux
```

### View environment variables
```bash
# Windows
echo %PATH%

# Mac/Linux
echo $PATH
```

## 🧪 Testing API with curl

### Register user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123","role":"organizer"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@college.edu","password":"admin123"}'
```

### Get events (with token)
```bash
curl -X GET http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create event (with token)
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"eventName":"Test Event","eventType":"technical","department":"CS","date":"2024-06-01","totalParticipants":100,"attendanceCount":95}'
```

## 📊 Git Commands (Optional)

```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: EventVista application"

# Add remote
git remote add origin <your-repo-url>

# Push to remote
git push -u origin main
```

## 🌐 Browser Developer Tools

### Open DevTools
- **Chrome/Edge**: F12 or Ctrl+Shift+I (Cmd+Option+I on Mac)
- **Firefox**: F12 or Ctrl+Shift+I (Cmd+Option+I on Mac)

### Useful DevTools Tabs
- **Console**: View logs and errors
- **Network**: Monitor API calls
- **Application**: View localStorage (token storage)
- **Elements**: Inspect HTML/CSS

## 💡 Quick Tips

### View backend logs
Backend terminal shows all API requests and MongoDB operations

### View frontend logs
Browser console shows React errors and API responses

### Clear localStorage (logout manually)
```javascript
// In browser console
localStorage.clear()
```

### Check if backend is running
Open http://localhost:5000 in browser
Should see: `{"message":"EventVista API is running"}`

### Check if frontend is running
Open http://localhost:3000 in browser
Should see the login page

---

## 🎯 Most Common Commands

```bash
# Start everything (run in separate terminals)
cd backend && npm run dev
cd frontend && npm run dev

# Reset database
cd backend && npm run seed

# Reinstall everything
cd backend && rm -rf node_modules && npm install
cd frontend && rm -rf node_modules && npm install
```

---

Keep this cheat sheet handy for quick reference! 📝✨

# Troubleshooting Guide - Salon Management System

## Why You're Not Seeing Changes

### Step 1: Seed the Database (CRITICAL - Do This First!)

The frontend needs Services and Employees data to work. Run this command:

```bash
cd backend
npm run seed
```

This will populate your MongoDB with:
- 18 Services (Haircut, Shaving, Bleach, etc.)
- 25 Employees (Lalit Yadav, Mobin, Nikita, etc.)

**Expected Output:**
```
✅ Connected to MongoDB
📦 Seeding Services...
   ✓ Created: Haircut - ₹300
   ✓ Created: Shaving - ₹80
   ...
✅ Services: 18 created, 0 skipped
👥 Seeding Employees...
   ✓ Created: Lalit Yadav (Mens Staff)
   ...
✅ Employees: 25 created, 0 skipped
🎉 Database seeding completed successfully!
```

### Step 2: Verify Backend is Running

Open a new terminal and check:

```bash
cd backend
npm start
```

**Expected Output:**
```
Server running on port 3000
✅ Default admin created successfully
```

### Step 3: Restart Frontend Dev Server

**IMPORTANT:** Vite needs to be restarted to pick up changes!

1. Stop the current frontend server (Ctrl+C)
2. Restart it:

```bash
cd frontend
npm run dev
```

**Expected Output:**
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3001/
  ➜  Network: use --host to expose
```

### Step 4: Clear Browser Cache

1. Open browser DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"
4. Or use Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)

### Step 5: Check Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. Look for any red error messages
4. Common errors:
   - `Network Error` → Backend not running
   - `401 Unauthorized` → Need to login
   - `Failed to load services` → Database not seeded

### Step 6: Test the Flow

1. **Login:**
   - Go to: http://localhost:3001/admin/login
   - Username: `admin`
   - Password: `admin123`

2. **Check Dashboard:**
   - After login, you should see the dashboard
   - Navigate to "Create Bill" or "Add Customer"

3. **Verify Data Loads:**
   - In "Create Bill" page, you should see:
     - Services dropdown with options (Haircut, Shaving, etc.)
     - Employees dropdown with names (Lalit Yadav, Mobin, etc.)
   - If dropdowns are empty → Database not seeded!

### Step 7: Verify API Connection

Open browser console and test:

```javascript
// Check if API is accessible
fetch('http://localhost:3000/api/health')
  .then(r => r.json())
  .then(console.log)
```

Should return: `{ message: 'Salon Management System API is running' }`

## Common Issues & Solutions

### Issue: "Failed to load services or employees"
**Solution:** Run `npm run seed` in the backend folder

### Issue: "Network Error" or "CORS Error"
**Solution:** 
1. Make sure backend is running on port 3000
2. Check `backend/server.js` has CORS enabled
3. Verify `frontend/src/services/api.js` has correct baseURL

### Issue: Dropdowns are empty
**Solution:** Database is empty - run the seed script!

### Issue: Changes not reflecting in browser
**Solution:**
1. Restart frontend dev server
2. Clear browser cache
3. Check if files were actually saved

### Issue: "Cannot GET /admin/dashboard"
**Solution:** Make sure you're logged in first (go to /admin/login)

## Quick Checklist

- [ ] Backend is running (`npm start` in backend folder)
- [ ] Database is seeded (`npm run seed` in backend folder)
- [ ] Frontend is running (`npm run dev` in frontend folder)
- [ ] Browser cache cleared
- [ ] Logged in with admin credentials
- [ ] No errors in browser console

## Still Not Working?

1. Check MongoDB is running:
   ```bash
   # Windows (if MongoDB is installed as service)
   # Check Services app for MongoDB
   
   # Or check connection string in backend/.env
   ```

2. Verify .env file exists in backend folder:
   ```
   MONGODB_URI=mongodb://localhost:27017/salon_management
   JWT_SECRET=your_secret_key
   PORT=3000
   ```

3. Check backend logs for errors
4. Check frontend console for errors
5. Verify all dependencies installed:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

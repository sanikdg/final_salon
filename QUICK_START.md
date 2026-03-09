# Quick Start Guide

## Follow These Steps in Order:

### 1. Start Backend Server
```bash
cd backend
npm start
```
**Wait for:** "Server running on port 3000"

### 2. Seed Database (IMPORTANT!)
```bash
cd backend
npm run seed
```
**Wait for:** "🎉 Database seeding completed successfully!"

### 3. Start Frontend (in a NEW terminal)
```bash
cd frontend
npm run dev
```
**Wait for:** "Local: http://localhost:3001/"

### 4. Open Browser
1. Go to: http://localhost:3001/admin/login
2. Login with:
   - Username: `admin`
   - Password: `admin123`

### 5. Test Create Bill Page
1. Navigate to "Create Bill" or "Add Customer"
2. You should see:
   - ✅ Services dropdown populated (Haircut, Shaving, etc.)
   - ✅ Employees dropdown populated (Lalit Yadav, Mobin, etc.)
   - ✅ Can add multiple services
   - ✅ Can assign different employees to each service
   - ✅ Total calculates automatically

### 6. Test Daily Reports
1. Navigate to "Daily Reports"
2. Select today's date
3. Should show empty state or bills if any exist

---

## If Services/Employees Dropdowns Are Empty:

**The database is not seeded!** Run:
```bash
cd backend
npm run seed
```

Then refresh the browser page.

---

## If You See "Network Error":

1. Check backend is running: http://localhost:3000/api/health
2. Should return: `{"message":"Salon Management System API is running"}`
3. If not, start backend: `cd backend && npm start`

---

## If Changes Don't Appear:

1. **Restart frontend:** Stop (Ctrl+C) and run `npm run dev` again
2. **Hard refresh browser:** Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
3. **Clear browser cache:** F12 → Application → Clear Storage

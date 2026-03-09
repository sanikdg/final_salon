# Salon Management System - Backend API

A complete Node.js + Express + MongoDB backend for managing a salon business.

## Features

1. **Admin Authentication**
   - Login with username and password
   - JWT-based authentication
   - Protected routes

2. **Employee Management (CRUD)**
   - Create, read, update, and delete employees
   - Track employee details (name, email, phone, address, position, salary)
   - Active/inactive status

3. **Service Management (CRUD)**
   - Create, read, update, and delete services
   - Set price per service
   - Service duration tracking
   - Active/inactive status

4. **Customer Management**
   - Create, read, update, and delete customers
   - Store customer information (name, email, phone, address, etc.)

5. **Billing System**
   - Create bills with multiple services
   - Assign each service to an employee
   - Auto-calculation of subtotal and total
   - Support for Cash and UPI payment methods
   - Bill date tracking
   - Discount support

6. **Reports**
   - Day-wise total earnings
   - Employee-wise customers handled
   - Employee-wise services done

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

## Project Structure

```
salon/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── employeeController.js
│   ├── serviceController.js
│   ├── customerController.js
│   ├── billController.js
│   └── reportController.js
├── middleware/
│   └── auth.js             # JWT authentication middleware
├── models/
│   ├── Admin.js
│   ├── Employee.js
│   ├── Service.js
│   ├── Customer.js
│   └── Bill.js
├── routes/
│   ├── authRoutes.js
│   ├── employeeRoutes.js
│   ├── serviceRoutes.js
│   ├── customerRoutes.js
│   ├── billRoutes.js
│   └── reportRoutes.js
├── server.js               # Main server file
├── package.json
└── .env.example
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/salon_management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

3. Make sure MongoDB is running on your system.

4. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register admin (optional, for initial setup)
- `POST /api/auth/login` - Admin login

### Employees
- `GET /api/employees` - Get all employees
- `GET /api/employees/:id` - Get employee by ID
- `POST /api/employees` - Create employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

### Services
- `GET /api/services` - Get all services
- `GET /api/services/:id` - Get service by ID
- `POST /api/services` - Create service
- `PUT /api/services/:id` - Update service
- `DELETE /api/services/:id` - Delete service

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Bills
- `GET /api/bills` - Get all bills
- `GET /api/bills/:id` - Get bill by ID
- `POST /api/bills` - Create bill
- `PUT /api/bills/:id` - Update bill
- `DELETE /api/bills/:id` - Delete bill

### Reports
- `GET /api/reports/day-wise-earnings?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Day-wise earnings
- `GET /api/reports/employee-customers?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Employee-wise customers
- `GET /api/reports/employee-services?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Employee-wise services

## Authentication

All routes except `/api/auth/login` and `/api/auth/register` require authentication. Include the JWT token in the request header:

```
Authorization: Bearer <your_jwt_token>
```

## Example API Usage

### 1. Register/Login
```bash
POST /api/auth/login
{
  "username": "admin",
  "password": "password123"
}
```

### 2. Create Employee
```bash
POST /api/employees
Headers: Authorization: Bearer <token>
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "position": "Hair Stylist",
  "salary": 5000
}
```

### 3. Create Service
```bash
POST /api/services
Headers: Authorization: Bearer <token>
{
  "name": "Haircut",
  "description": "Regular haircut",
  "price": 500,
  "duration": 30
}
```

### 4. Create Customer
```bash
POST /api/customers
Headers: Authorization: Bearer <token>
{
  "name": "Jane Smith",
  "phone": "9876543210",
  "email": "jane@example.com"
}
```

### 5. Create Bill
```bash
POST /api/bills
Headers: Authorization: Bearer <token>
{
  "customer": "customer_id",
  "items": [
    {
      "service": "service_id",
      "employee": "employee_id"
    }
  ],
  "discount": 0,
  "paymentMethod": "Cash"
}
```

## Notes

- All timestamps are automatically managed by Mongoose
- Bill numbers are auto-generated
- Bill totals are automatically calculated
- All routes (except auth) require JWT authentication
- Date filters in reports are optional query parameters

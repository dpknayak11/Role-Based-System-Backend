# Backend API – Role Based System

## Project Overview

This backend system is built using **Node.js, Express.js, and MongoDB**.
The project follows a **clean architecture with role-based access control** where account creation is controlled by specific roles.

The system contains **three main roles**:

* **Admin**
* **Service Provider**
* **User**

Important rule:

* **Users cannot register themselves**
* Accounts are created only by authorized roles in the system

This architecture is useful for **SaaS platforms, service platforms, and multi-tenant systems**.

---

# Role Hierarchy

```
Admin
  ↓
Service Provider
  ↓
Users
```

### Admin

Responsibilities:

* Created automatically using a **startup seed script**
* Has full system access
* Creates **Service Providers**
* Manages providers and users

---

### Service Provider

Responsibilities:

* Created by **Admin**
* Can manage users under them
* Can create **Users**

---

### User

Responsibilities:

* Created only by **Service Providers**
* Cannot create accounts
* Cannot register themselves
* Only uses platform services

---

# Project Folder Structure

```
backend
│
├── config
│   └── db.js
│
├── models
│   └── user.model.js
│
├── controllers
│   └── user.controller.js
│
├── services
│   └── user.service.js
│
├── routes
│   └── user.routes.js
│
├── validations
│   └── user.validation.js
│
├── middleware
│   ├── error.middleware.js
│   └── auth.middleware.js
│
├── utils
│   └── hashPassword.js
│
├── scripts
│   └── createAdmin.js
│
├── app.js
├── server.js
└── README.md
```

### Folder Purpose

| Folder      | Purpose                          |
| ----------- | -------------------------------- |
| config      | database connection              |
| models      | mongoose schemas                 |
| controllers | request & response logic         |
| services    | business logic                   |
| routes      | API endpoints                    |
| validations | Joi validation schemas           |
| middleware  | auth,  error handlers            |
| utils       | helper functions                 |
| scripts     | seed scripts                     |

---

# Admin Seed Script

The **Admin user is automatically created using a script** when the system starts.

Location:

```
/scripts/createAdmin.js
```

Flow:

```
Server Start
   ↓
Run Admin Script
   ↓
Check if Admin Exists
   ↓
Create Admin if not exists
```

This ensures the system **always has a main administrator**.

---

# API Creation Rules

### Admin APIs

Admin can create **Service Providers**.

Example endpoint:

```
POST /api/admin/create-provider
```

Admin abilities:

* Create service providers
* View system users
* Manage providers

---

### Service Provider APIs

Service providers can create **Users**.

Example endpoint:

```
POST /api/provider/create-user
```

Provider abilities:

* Create users
* Manage their users

---

### User Rules

Users:

* Cannot self register
* Cannot create accounts
* Only access system services

---

# Request Flow

```
Client Request
     ↓
Routes
     ↓
Validation Middleware Joi
     ↓
Controller
     ↓
Service Layer
     ↓
Model (Mongoose)
     ↓
MongoDB Database
     ↓
Response
```

This layered structure keeps the backend **clean and maintainable**.

---

# Security Features

The system includes:

* **bcrypt password hashing**
* **Joi request validation**
* **centralized error handling**
* **role-based access control**
* **controlled account creation**

---

# Project Installation

Install all required dependencies:

```bash
npm install express mongoose joi bcrypt bcryptjs cors dotenv jsonwebtoken moment moment-timezone
```

These packages provide:

| Package           | Purpose               |
| ----------------- | --------------------- |
| express           | API server            |
| mongoose          | MongoDB ORM           |
| joi               | request validation    |
| bcrypt / bcryptjs | password hashing      |
| cors              | allow frontend access |
| dotenv            | environment variables |
| jsonwebtoken      | authentication        |
| moment            | date handling         |
| moment-timezone   | timezone management   |

---

# Example Database Data

## Admin (Created by Script)

```json
{
  "_id": "64a001",
  "name": "Admin",
  "email": "admin@system.com",
  "password": "$2b$10$hashedpassword",
  "role": "admin",
  "createdBy": null,
  "createdAt": "2026-03-05T10:00:00Z"
}
```

---

## Service Providers (Created by Admin)

```json
[
  {
    "_id": "64a002",
    "name": "Provider One",
    "email": "provider1@system.com",
    "password": "$2b$10$hashedpassword",
    "role": "service_provider",
    "createdBy": "64a001",
    "createdAt": "2026-03-05T10:10:00Z"
  },
  {
    "_id": "64a003",
    "name": "Provider Two",
    "email": "provider2@system.com",
    "password": "$2b$10$hashedpassword",
    "role": "service_provider",
    "createdBy": "64a001",
    "createdAt": "2026-03-05T10:15:00Z"
  }
]
```

---

## Users (Created by Service Provider)

```json
[
  {
    "_id": "64a004",
    "name": "User One",
    "email": "user1@system.com",
    "password": "$2b$10$hashedpassword",
    "role": "user",
    "createdBy": "64a002",
    "createdAt": "2026-03-05T10:20:00Z"
  },
  {
    "_id": "64a005",
    "name": "User Two",
    "email": "user2@system.com",
    "password": "$2b$10$hashedpassword",
    "role": "user",
    "createdBy": "64a002",
    "createdAt": "2026-03-05T10:25:00Z"
  },
  {
    "_id": "64a006",
    "name": "User Three",
    "email": "user3@system.com",
    "password": "$2b$10$hashedpassword",
    "role": "user",
    "createdBy": "64a003",
    "createdAt": "2026-03-05T10:30:00Z"
  }
]
```

---

# Important Fields

| Field       | Meaning                         |
| ----------- | ------------------------------- |
| `_id`       | unique user id                  |
| `role`      | admin / service_provider / user |
| `createdBy` | which user created the account  |
| `password`  | bcrypt hashed password          |
| `createdAt` | account creation time           |

---

# Final System Structure

```
Admin
 │
 ├── Service Provider 1
 │      ├── User 1
 │      └── User 2
 │
 └── Service Provider 2
        └── User 3
```

---

# Summary

This backend architecture provides:

* Clean modular folder structure
* Role-based user creation
* Secure password handling
* Validated API requests
* Scalable backend design

The system is suitable for **production level applications such as SaaS platforms, service management systems, and multi-tenant platforms**.

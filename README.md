# LMS Backend Engine

A production-ready RESTful API built with Express.js to power modern Learning Management Platforms. Designed with security-first principles, custom middleware pipelines, multi-role access control, and integrated Razorpay payment verification.

---

## Overview

This repository contains the backend engine for an enterprise-grade Learning Management System (LMS). It is decoupled from the frontend and provides a complete server foundation for user authentication, course lifecycle management, media uploads, and secure financial transactions.

The API is frontend-agnostic and can serve a React/Next.js web app, a Flutter/React Native mobile app, or a desktop client.

---

## Key Features

**Authentication & Authorization**
- JWT authentication with HTTP-only cookies
- Role-based access control separating Students, Instructors, and Admins
- Password hashing with `bcryptjs`
- Password reset and update flows with validation

**Razorpay Payment Gateway Integration**
- Dynamic order generation with server-side validation
- Cryptographic payment verification using HMAC-SHA256 signatures (timing-attack safe)
- Automated enrollment pipeline on verified payment completion

**Validation & Error Handling**
- Unified validation middleware built on `express-validator`
- Custom `AppError` class for operational error categorization
- Global error-handling middleware for consistent JSON error responses
- `catchAsync` wrapper to remove repetitive try-catch blocks in controllers

**Media Management & Streaming**
- Multi-part form handling with Multer
- Cloudinary integration for asset storage (avatars, course thumbnails, video lectures)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ES6+ Modules) |
| Framework | Express.js |
| Database | MongoDB (Mongoose ODM) |
| Authentication | JSON Web Tokens, bcryptjs |
| Validation | express-validator |
| Payments | Razorpay Node.js SDK, crypto (HMAC verification) |
| File Processing | Multer, Cloudinary SDK |

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ABHI2005jeet/LMS-PAYMENT-GATEWAY.git
cd LMS-PAYMENT-GATEWAY
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory (see `.env.example` for reference):

```env
# Server Configuration
PORT=8000
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=mongodb+srv://username:password@host-db.op3zap5.mongodb.net/lms_database

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES_IN=7

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Security Configuration
BCRYPT_SALT_ROUNDS=10
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Razorpay Credentials
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 4. Run the server

```bash
# Development mode (Nodemon)
npm run dev

# Production mode
npm start
```

---

## License

Distributed under the MIT License. See `LICENSE` for details.
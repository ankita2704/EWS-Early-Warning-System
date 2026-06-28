# EWS - Early Warning System

A lightweight web-based fraud and risk monitoring system that lets users upload transaction CSV files, process them, and view high-risk alerts.

## Features
- Employee registration and login
- CSV transaction upload and processing
- Risk alert generation based on transaction behavior
- Dashboard for alerts and customer monitoring

## Tech Stack
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- Multer + CSV Parser

## Quick Start
```bash
npm install
npm start
```

Create a `.env` file with:
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/ews
JWT_SECRET=your_secret_key
```

Open http://localhost:3000

## Purpose
This project demonstrates a simple early-warning system for financial monitoring and suspicious activity detection.

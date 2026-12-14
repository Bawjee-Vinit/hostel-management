# Hostel Management System
React, Node.js, Express, MongoDB

Features: admin login, room allotment with capacity check, fee status, vacate, complaints, search.

Performance: indexes, pagination, debounced search, 30s cache, compression, lean queries, lazy loading.

## Run (Node 18+ and MongoDB required)
    cd server && npm install && cp .env.example .env
    npm run seed   # deletes old data, adds sample data
    npm start

In another terminal:

    cd client && npm install && npm run dev

Open http://localhost:5173 (admin / admin123). Performance check: `npm run bench` in server.

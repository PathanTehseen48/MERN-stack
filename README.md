# Student Management System (MERN)

## Requirements
- Node.js (LTS)
- MongoDB Community Server running locally
- MongoDB Compass (optional)

## Setup
1. Open this folder in VS Code.
2. Open a terminal in this folder.
3. Install dependencies:
   ```bash
   npm run install-all
   ```
4. Create `server/.env` and add:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/student_management
   ```
5. Start both apps:
   ```bash
   npm run dev
   ```
6. Open http://localhost:5173

The React app calls the Express API at http://localhost:5000/api/students.
No Postman is required. Use the website to add, edit, search and delete records.

## Project structure
- `client/` React + Vite frontend
- `server/` Express API + Mongoose model

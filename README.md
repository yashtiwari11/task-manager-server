# Task Manager Server

Backend API for the Taskly task management application built with Express.js, MongoDB, and JWT authentication.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express 5
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Password Hashing**: bcryptjs
- **Environment Variables**: dotenv

## Project Structure

```
src/
├── app.js                      # Express app entry point
├── config/
│   └── db.js                   # MongoDB connection setup
├── controllers/
│   ├── auth.controller.js      # Authentication handlers
│   └── task.controller.js      # Task CRUD + archive + invite handlers
├── services/
│   ├── auth.service.js         # Authentication business logic
│   └── task.service.js         # Task business logic
├── middlewares/
│   ├── auth.middleware.js      # JWT verification middleware
│   └── validate.middleware.js  # Joi validation middleware
├── models/
│   ├── user.model.js           # User schema
│   └── task.model.js           # Task schema (with archive & invite)
├── routes/
│   ├── auth.routes.js          # Auth endpoints
│   └── task.routes.js          # Task endpoints
└── validators/
    ├── auth.validator.js       # Joi schemas for authentication
    └── task.validator.js       # Joi schemas for tasks
```

## Features

### Authentication & Authorization
- User registration with validation
- User login with JWT token generation
- Password hashing with bcryptjs (10 salt rounds)
- Protected routes using JWT middleware
- Token expiration (1 day)

### Task Management
- **CRUD Operations**: Create, read, update, and delete tasks
- **Field Validation**: All task fields validated using Joi
  - Title: required, 1-200 characters
  - Description: required, 1-1000 characters
  - Priority: required, must be "Low", "Medium", or "High"
  - Due Date: required, valid ISO date
  - Status: "Pending" or "Completed" (default: "Pending")

### Archive Feature
- Tasks can be archived/unarchived
- Archived tasks excluded from main queries
- Separate endpoint for fetching archived tasks
- Only task creator can archive/unarchive

### Collaboration (Task Invites)
- Task creators can invite registered users via email
- Invited users see shared tasks in their dashboard
- **Access Control**:
  - **Creator**: Full access (view, edit, delete, archive, invite)
  - **Invited User**: View + update status only
  - Unauthorized actions return 403 Forbidden

### Additional Features
- Server-side pagination (configurable limit)
- Filter by status and priority
- Search tasks by title (case-insensitive regex)
- Proper error handling with appropriate status codes
- Clean separation of concerns (controllers → services → models)

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create environment file**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/taskly
   JWT_SECRET=your_super_secret_jwt_key_here
   ```

   **Environment Variables:**
   - `PORT`: Server port (default: 5000)
   - `MONGO_URI`: MongoDB connection string
   - `JWT_SECRET`: Secret key for JWT signing (use a strong, random string)

3. **Start the server**
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```

   The server will start at `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Validation:**
- Name: 2-50 characters, required
- Email: valid email format, required
- Password: minimum 6 characters, required

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Task Endpoints (Protected)

> **Note:** All task endpoints require JWT authentication. Include the token in the Authorization header:
> ```
> Authorization: Bearer <your_jwt_token>
> ```

#### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive README files",
  "priority": "High",
  "dueDate": "2024-12-31"
}
```

**Response (201):**
```json
{
  "message": "Task created successfully",
  "task": { ... }
}
```

#### Get Active Tasks (with pagination, filtering, search)
```http
GET /api/tasks?page=1&limit=5&status=Pending&priority=High&search=project
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 5)
- `status`: Filter by status ("Pending" or "Completed")
- `priority`: Filter by priority ("Low", "Medium", "High")
- `search`: Search in task titles (case-insensitive)

**Response (200):**
```json
{
  "currentPage": 1,
  "totalPages": 3,
  "totalTasks": 15,
  "tasks": [...]
}
```

#### Get Archived Tasks
```http
GET /api/tasks/archived?page=1&limit=5
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "currentPage": 1,
  "totalPages": 2,
  "totalTasks": 8,
  "tasks": [...]
}
```

#### Update Task
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "Completed",
  "priority": "Medium"
}
```

**Access Control:**
- Creator: Can update all fields
- Invited user: Can only update `status` field
- Others: 403 Forbidden

**Response (200):**
```json
{
  "message": "Task updated successfully",
  "task": { ... }
}
```

#### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

**Access Control:** Only task creator can delete (403 for others)

**Response (200):**
```json
{
  "message": "Task deleted successfully"
}
```

#### Archive/Unarchive Task
```http
PATCH /api/tasks/:id/archive
Authorization: Bearer <token>
Content-Type: application/json

{
  "archive": true
}
```

**Access Control:** Only task creator (403 for others)

**Response (200):**
```json
{
  "message": "Task archived successfully",
  "task": { ... }
}
```

#### Invite User to Task
```http
POST /api/tasks/:id/invite
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "collaborator@example.com"
}
```

**Access Control:** Only task creator

**Validation:**
- User must be registered
- Cannot invite yourself
- Cannot invite the same user twice

**Response (200):**
```json
{
  "message": "User invited successfully",
  "task": {
    ...
    "invitedUsers": [...]
  }
}
```

#### Remove Invited User
```http
DELETE /api/tasks/:id/invite/:userId
Authorization: Bearer <token>
```

**Access Control:** Only task creator

**Response (200):**
```json
{
  "message": "User removed from task successfully",
  "task": { ... }
}
```

## Error Responses

The API returns appropriate HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

**Error Response Format:**
```json
{
  "message": "Error description",
  "errors": ["Detailed error 1", "Detailed error 2"]
}
```

## Database Models

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Task Model
```javascript
{
  title: String (required),
  description: String (required),
  priority: String (enum: Low/Medium/High, default: Low),
  status: String (enum: Pending/Completed, default: Pending),
  dueDate: Date (required),
  isArchived: Boolean (default: false),
  user: ObjectId (ref: User, required),
  invitedUsers: [ObjectId (ref: User)],
  createdAt: Date,
  updatedAt: Date
}
```

## Development

### Scripts
```bash
# Start with nodemon (auto-reload)
npm run dev
```

### Dependencies
```json
{
  "bcryptjs": "^3.0.3",
  "cors": "^2.8.6",
  "dotenv": "^17.3.1",
  "express": "^5.2.1",
  "joi": "^18.0.2",
  "jsonwebtoken": "^9.0.3",
  "mongoose": "^9.2.2"
}
```

### Dev Dependencies
```json
{
  "nodemon": "^3.1.14"
}
```

## Security Considerations

- Passwords are hashed using bcryptjs with 10 salt rounds
- JWT tokens expire after 1 day
- Environment variables stored in `.env` (not committed to git)
- Input validation on all endpoints using Joi
- Access control enforced at service layer
- CORS enabled for cross-origin requests

## License

ISC

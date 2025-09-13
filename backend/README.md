# User Management Backend API

A Node.js Express backend API for user and session management with PostgreSQL database.

## Features

- **User Management**: Create, read, update, delete users
- **Session Management**: Create and terminate user sessions
- **Authentication**: JWT-based authentication with secure password hashing
- **Validation**: Input validation using Zod schemas
- **Pagination**: Paginated user listing
- **Domain Validations**: Business rule enforcement
- **Error Handling**: Comprehensive error handling and logging
- **Security**: CORS, Helmet, and secure headers

## Tech Stack

- Node.js 22+
- TypeScript 5+
- Express.js
- PostgreSQL
- Prisma ORM
- JWT for authentication
- bcryptjs for password hashing
- Zod for validation

## API Endpoints

### Users

- `POST /api/users/signup` - Create a new user
- `POST /api/users/signin` - Sign in user
- `GET /api/users` - Get all users (paginated, requires auth)
- `GET /api/users/:id` - Get user by ID (requires auth)
- `PUT /api/users/:id` - Update user (requires auth)
- `DELETE /api/users/:id` - Delete user (requires auth)

### Sessions

- `GET /api/sessions/me` - Get current user info (requires auth)
- `POST /api/sessions` - Create session for user (requires auth)
- `DELETE /api/sessions/current` - Terminate current session (requires auth)
- `DELETE /api/sessions/all` - Terminate all user sessions (requires auth)
- `DELETE /api/sessions/:sessionId` - Terminate specific session (requires auth)

## Setup

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Environment setup**:

   ```bash
   cp env.example .env
   # Edit .env with your database and JWT configuration
   ```

3. **Database setup**:

   ```bash
   # Generate Prisma client
   npm run db:generate

   # Push schema to database
   npm run db:push

   # Or run migrations
   npm run db:migrate
   ```

4. **Start development server**:

   ```bash
   npm run dev
   ```

5. **Build and start production server**:
   ```bash
   npm run build
   npm start
   ```

## Testing

### Prerequisites

1. PostgreSQL running on localhost:5432
2. Test database `user_management_test` created
3. Dependencies installed: `npm install`

### Setup Test Database

```bash
# Create test database
createdb user_management_test

# Or use the setup script
./scripts/setup-test-db.sh
```

### Run Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch

# Run specific test suites
npm test -- --testPathPattern=unit
npm test -- --testPathPattern=integration
```

### Test Coverage

The test suite provides 100% coverage for:

- Authentication utilities
- User management operations
- Session management
- API endpoints
- Middleware functions
- Validation schemas

See `tests/README.md` for detailed testing documentation.

## Docker

### Development with Docker Compose

```bash
docker-compose up -d
```

### Production Build

```bash
docker build -t user-management-backend .
docker run -p 3001:3001 user-management-backend
```

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT signing
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS

## Domain Validations

- Creation time cannot be updated
- Last update time is automatically updated
- First and Last Name cannot be updated for inactive users
- Inactive users cannot create sessions
- Email must be unique
- Passwords are hashed using bcryptjs

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message",
  "details": "Additional error details (in development)"
}
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Pagination

User listing supports pagination:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 6, max: 100)

Response includes pagination metadata:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 6,
    "total": 25,
    "pages": 5
  }
}
```

# User Management System

A full-stack user management application with a React frontend and Node.js Express backend, featuring user registration, authentication, session management, and a comprehensive admin dashboard.

## Features

### Backend (Node.js Express API)

- **User Management**: Complete CRUD operations for users
- **Session Management**: JWT-based authentication with session tracking
- **Domain Validations**: Business rule enforcement
- **Pagination**: Efficient user listing with pagination
- **Security**: CORS, Helmet, input validation, and secure password hashing
- **Error Handling**: Comprehensive error handling and logging

### Frontend (Next.js 15)

- **Authentication**: Sign up, sign in, and sign out functionality
- **User Dashboard**: Admin interface for managing users
- **Theme Support**: Dark and light theme with persistence
- **Responsive Design**: Mobile-first responsive design
- **Real-time Updates**: Optimistic UI updates with revalidation

### Database (PostgreSQL)

- **User Model**: Complete user information with status tracking
- **Session Model**: Session management with termination tracking
- **Relationships**: Proper foreign key relationships
- **Migrations**: Database schema versioning

## Tech Stack

### Backend

- Node.js 22+
- TypeScript 5+
- Express.js
- PostgreSQL
- Prisma ORM
- JWT authentication
- bcryptjs for password hashing
- Zod for validation

### Frontend

- Next.js 15+
- TypeScript 5+
- React 18+
- Tailwind CSS
- Prisma Client
- Next Themes
- Playwright for testing

### DevOps

- Docker & Docker Compose
- PostgreSQL 15
- Multi-stage builds
- Health checks

## Prerequisites

- Node.js 22+
- Docker & Docker Compose
- PostgreSQL (if running locally)

## Quick Start

### Using Global Makefile (Recommended)

1. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd user-management
   ```

2. **Complete setup and start development**:

   ```bash
   make quick-start
   ```

   This will:

   - Check prerequisites (Docker, Node.js)
   - Set up environment files
   - Install dependencies
   - Start database
   - Run database migrations
   - Start both frontend and backend servers

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Database: localhost:5432

### Using Docker Compose

1. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd user-management
   ```

2. **Start all services**:

   ```bash
   docker-compose up -d
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Database: localhost:5432

### Manual Setup

#### Backend Setup

1. **Navigate to backend directory**:

   ```bash
   cd backend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Set up environment**:

   ```bash
   cp env.example .env
   # Edit .env with your database configuration
   ```

4. **Set up database**:

   ```bash
   npm run db:generate
   npm run db:push
   ```

5. **Start backend**:
   ```bash
   npm run dev
   ```

#### Frontend Setup

1. **Navigate to frontend directory**:

   ```bash
   cd frontend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Set up environment**:

   ```bash
   cp env.local.example .env.local
   # Edit .env.local with your API URL
   ```

4. **Start frontend**:
   ```bash
   npm run dev
   ```

## 🛠 Global Makefile Commands

The project includes a comprehensive global Makefile for easy development:

### Quick Commands

```bash
make help          # Show all available commands
make quick-start   # Complete setup and start development
make quick-test    # Install dependencies and run all tests
```

### Development

```bash
make dev           # Start both frontend and backend
make dev-frontend  # Start frontend only
make dev-backend   # Start backend only
make status        # Check service status
```

### Testing

```bash
make test                    # Run all tests (frontend + backend)
make test-frontend          # Run frontend tests only
make test-backend           # Run backend tests only
make test-frontend-ui       # Run frontend tests with UI
make test-frontend-headed   # Run frontend tests in headed mode
make test-frontend-specific SUITE=auth  # Run specific test suite
```

### Database Management

```bash
make db-setup      # Set up database with Docker
make db-start      # Start database
make db-stop       # Stop database
make db-reset      # Reset database (remove and recreate)
make db-migrate    # Run database migrations
make db-studio     # Open Prisma Studio
```

### Docker

```bash
make docker-up     # Start with Docker Compose
make docker-down   # Stop Docker Compose services
make docker-build  # Build Docker images
make docker-logs   # View logs
```

### Utilities

```bash
make install       # Install dependencies
make build         # Build for production
make clean         # Clean up build files
make logs          # Show application logs
```

## API Documentation

### Authentication Endpoints

- `POST /api/users/signup` - Create a new user
- `POST /api/users/signin` - Sign in user
- `GET /api/sessions/me` - Get current user info

### User Management Endpoints

- `GET /api/users` - Get all users (paginated)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Session Management Endpoints

- `POST /api/sessions` - Create session for user
- `DELETE /api/sessions/current` - Terminate current session
- `DELETE /api/sessions/all` - Terminate all user sessions
- `DELETE /api/sessions/:sessionId` - Terminate specific session

## Domain Validations

- **Creation Time**: Cannot be updated
- **Last Update Time**: Automatically updated on changes
- **Inactive Users**: Cannot update first/last name
- **Session Creation**: Inactive users cannot create sessions
- **Email Uniqueness**: Email addresses must be unique
- **Password Security**: Passwords are hashed using bcryptjs

## Testing

### Run Frontend Tests

```bash
cd frontend
npm run test
```

### Run E2E Tests

```bash
cd frontend
npm run test:e2e
```

## Docker

### Build Backend

```bash
cd backend
docker build -t user-management-backend .
```

### Build Frontend

```bash
cd frontend
docker build -t user-management-frontend .
```

### Run with Docker Compose

```bash
docker-compose up -d
```

## 📁 Project Structure

```
user-management/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── config/         # Database and auth configuration
│   │   ├── controllers/    # API route handlers
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── schemas/        # Validation schemas
│   │   └── index.ts        # Application entry point
│   ├── prisma/             # Database schema
│   ├── Dockerfile
│   └── package.json
├── frontend/               # Next.js React application
│   ├── src/
│   │   ├── app/           # Next.js app router
│   │   ├── components/    # React components
│   │   ├── lib/          # Utilities and API client
│   │   └── tests/        # Test files
│   ├── prisma/           # Database schema (legacy)
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml     # Multi-service orchestration
└── README.md
```

## 🔧 Environment Variables

### Backend (.env)

```env
DATABASE_URL="postgresql://username:password@localhost:5432/user_management?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
PORT=3001
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
```

## Deployment

### Production Build

```bash
# Build backend
cd backend && npm run build

# Build frontend
cd frontend && npm run build
```

### Docker Production

```bash
docker-compose -f docker-compose.yml up -d
```

## API Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "pagination": { ... } // Only for paginated endpoints
}
```

### Error Response

```json
{
  "error": "Error message",
  "details": { ... } // Only in development
}
```

## Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- CORS configuration
- Helmet security headers
- Input validation with Zod
- SQL injection prevention with Prisma
- XSS protection

## Theme Support

The application supports both dark and light themes with:

- System preference detection
- Manual theme switching
- Persistent theme selection
- Smooth theme transitions

## Responsive Design

- Mobile-first approach
- Responsive grid layouts
- Touch-friendly interfaces
- Optimized for all screen sizes

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Troubleshooting

### Common Issues

1. **Database Connection Issues**:

   - Ensure PostgreSQL is running
   - Check DATABASE_URL in .env
   - Run `npm run db:push` to sync schema

2. **CORS Issues**:

   - Check FRONTEND_URL in backend .env
   - Ensure frontend is running on correct port

3. **Authentication Issues**:

   - Check JWT_SECRET is set
   - Verify token is being sent in Authorization header

4. **Build Issues**:
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Ensure all environment variables are set

## Support

For support and questions, please open an issue in the repository.

---

**Note**: This application is designed for demonstration purposes. For production use, consider additional security measures, monitoring, and error handling.

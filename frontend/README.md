# User Management Frontend

A modern React frontend for the User Management System, built with Next.js 15, TypeScript, and Tailwind CSS. This frontend communicates with a dedicated Node.js Express backend API.

## Features

### Authentication & Authorization

- User registration and login
- JWT-based session management via backend API
- Session termination and cleanup
- Middleware-based route protection

### User Management

- Create, read, update, and delete users
- User status management (Active/Inactive)
- Login counter tracking
- Paginated user listing (6 users per page)
- Real-time form validation

### User Interface

- Modern, responsive design with Tailwind CSS
- Dark/Light theme support with persistence
- Tabbed authentication interface
- Modal-based user creation and editing
- Mobile-first responsive design

### Testing

- Comprehensive Playwright test suite
- Authentication flow testing
- Theme functionality testing
- Responsive design testing
- Dashboard functionality testing

### Containerization

- Docker support for easy deployment
- Docker Compose for local development
- Production-ready container configuration

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, CSS Variables
- **UI Components**: Radix UI, Lucide React icons
- **API Communication**: Fetch API with custom client
- **Authentication**: JWT tokens via backend API
- **Validation**: Zod schemas
- **Testing**: Playwright
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Node.js 22+
- Backend API running (see main project README)
- Docker (optional, for containerized deployment)

## Quick Start

### Option 1: Using Makefile (Recommended)

The easiest way to get started is using the provided Makefile:

```bash
# Clone the repository
git clone <repository-url>
cd user-management

# Complete setup (installs dependencies, sets up database, runs migrations)
make setup

# Start development server
make dev
```

### Option 1b: Using Startup Script

Alternatively, you can use the provided startup script:

```bash
# Clone the repository
git clone <repository-url>
cd user-management

# Complete setup
./start.sh setup

# Start development server
./start.sh dev
```

### Option 2: Manual Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd user-management
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment example file and configure your variables:

```bash
cp env.local.example .env.local
```

Update the `.env.local` file with your backend API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Makefile Commands

The project includes a comprehensive Makefile for easy development:

### Quick Commands

```bash
make help          # Show all available commands
make setup         # Complete project setup
make quick-start   # Setup and start everything
```

### Development

```bash
make dev           # Start development server
make dev-full      # Start database + development server
make build         # Build for production
make start         # Start production server
```

### Database Management

```bash
make db-setup      # Set up PostgreSQL with Docker
make db-start      # Start existing database container
make db-stop       # Stop database container
make db-reset      # Reset database (remove and recreate)
make db-migrate    # Run database migrations
make db-studio     # Open Prisma Studio
make db-test       # Test database connection
```

### Testing

```bash
make test          # Run all tests
make test-ui       # Run tests with UI
make test-headed   # Run tests in headed mode
```

### Docker

```bash
make docker-up     # Start with Docker Compose
make docker-down   # Stop Docker Compose services
make docker-build  # Build Docker image
```

### Utilities

```bash
make status        # Show service status
make logs          # Show application logs
make clean         # Clean up build files
make clean-docker  # Clean up Docker resources
```

## Startup Script

The project also includes a `start.sh` script as an alternative to the Makefile:

### Startup Script Commands

```bash
./start.sh setup     # Complete project setup
./start.sh dev       # Start development server (default)
./start.sh db-only   # Setup database only
./start.sh help      # Show help message
```

### Features

- Automatic prerequisite checking
- Colored output for better readability
- Error handling and validation
- Database container management
- Environment setup
- Dependency installation
- Migration running

## Docker Deployment

### Using Docker Compose (Recommended)

1. Ensure Docker and Docker Compose are installed
2. Run the application with database:

```bash
docker-compose up -d
```

This will start:

- PostgreSQL database on port 5432
- User Management application on port 3000

### Using Docker

1. Build the Docker image:

```bash
docker build -t user-management .
```

2. Run the container (ensure PostgreSQL is running):

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://postgres:postgres@host.docker.internal:5432/user_management?schema=public" \
  -e JWT_SECRET="your-jwt-secret" \
  -e NEXTAUTH_SECRET="your-nextauth-secret" \
  user-management
```

## Testing

### Run All Tests

```bash
npm run test
```

### Run Tests in UI Mode

```bash
npx playwright test --ui
```

### Run Specific Test Suites

```bash
# Authentication tests
npx playwright test tests/auth.spec.ts

# Dashboard tests
npx playwright test tests/dashboard.spec.ts

# Theme tests
npx playwright test tests/theme.spec.ts
```

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Dashboard pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── auth/              # Authentication components
│   ├── dashboard/         # Dashboard components
│   └── ui/                # Reusable UI components
├── lib/                   # Utility libraries
│   ├── actions/           # Server actions (API calls)
│   ├── api-client.ts      # Backend API client
│   ├── auth.ts            # Authentication utilities
│   ├── theme-provider.tsx # Theme context
│   ├── utils.ts           # Utility functions
│   └── validations.ts     # Zod schemas
└── middleware.ts          # Next.js middleware
```

## API Communication

### Server Actions (Frontend)

- `createUser(formData)` - Create a new user via backend API
- `signIn(formData)` - Authenticate user via backend API
- `signOut()` - Terminate user session via backend API
- `getUsers(page, limit)` - Get paginated users from backend API
- `updateUser(userId, formData)` - Update user information via backend API
- `deleteUser(userId)` - Delete a user via backend API
- `getCurrentUser()` - Get current authenticated user from backend API

### Backend API Endpoints

The frontend communicates with the following backend endpoints:

- `POST /api/users/signup` - User registration
- `POST /api/users/signin` - User authentication
- `GET /api/users` - Get paginated users
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/sessions/me` - Get current user
- `DELETE /api/sessions/current` - Sign out

## Data Models

The frontend works with the following data models (managed by the backend):

### User Model

- `id` - Unique identifier
- `firstName` - User's first name
- `lastName` - User's last name
- `email` - User's email (unique)
- `status` - User status (ACTIVE/INACTIVE)
- `loginCount` - Number of successful logins
- `createdAt` - Account creation timestamp
- `updatedAt` - Last update timestamp

## Security Features

- JWT tokens with secure signing (handled by backend)
- HTTP-only cookies for session storage
- CSRF protection via SameSite cookies
- Input validation with Zod schemas
- Secure API communication

## Domain Validations

- Creation time cannot be updated
- Last update time is automatically updated
- First and Last Name cannot be updated for inactive users
- Inactive users cannot create sessions
- Password confirmation validation on registration

## Development Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run test         # Run Playwright tests
```

## Production Considerations

### Environment Variables

- Configure proper backend API URL
- Set up proper CORS policies
- Use environment-specific configurations

### Security

- Enable HTTPS in production
- Use secure cookie settings
- Implement rate limiting
- Set up proper logging and monitoring
- Regular security audits

### Performance

- API response caching
- CDN for static assets
- Image optimization
- Bundle size optimization
- Lazy loading

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.

## Future Improvements

- [ ] Email verification for user registration
- [ ] Password reset functionality
- [ ] User role management
- [ ] Audit logging
- [ ] API rate limiting
- [ ] User profile pictures
- [ ] Advanced search and filtering
- [ ] Export functionality
- [ ] Real-time notifications
- [ ] Multi-language support

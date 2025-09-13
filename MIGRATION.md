# Migration Guide: Next.js Server to Node.js Express Backend

This guide explains the migration from Next.js server-side implementation to a dedicated Node.js Express backend.

## 🔄 What Changed

### Backend Architecture

- **Before**: Next.js API routes with server actions
- **After**: Dedicated Node.js Express server with REST API

### Database Access

- **Before**: Direct Prisma client calls in server actions
- **After**: API client making HTTP requests to backend

### Authentication

- **Before**: JWT handling in Next.js middleware
- **After**: Backend JWT validation with API client

## 📁 File Changes

### New Backend Files

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts      # Prisma client configuration
│   │   └── auth.ts          # JWT and password utilities
│   ├── controllers/
│   │   ├── userController.ts    # User CRUD operations
│   │   └── sessionController.ts # Session management
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication
│   │   ├── validation.ts        # Input validation
│   │   └── errorHandler.ts      # Error handling
│   ├── routes/
│   │   ├── userRoutes.ts        # User API routes
│   │   └── sessionRoutes.ts     # Session API routes
│   ├── schemas/
│   │   └── validation.ts        # Zod validation schemas
│   └── index.ts                 # Express app entry point
├── prisma/
│   └── schema.prisma            # Database schema
├── Dockerfile
├── docker-compose.yml
└── package.json
```

### Updated Frontend Files

```
frontend/src/lib/
├── api-client.ts           # NEW: HTTP client for backend API
├── auth-backend.ts         # NEW: Backend-compatible auth utilities
├── actions/
│   └── user-actions.ts     # UPDATED: Now uses API client
└── middleware.ts           # UPDATED: Uses new auth utilities
```

## 🔧 Configuration Changes

### Environment Variables

#### Backend (.env)

```env
DATABASE_URL="postgresql://username:password@localhost:5432/user_management?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
PORT=3001
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
```

## 🚀 Migration Steps

### 1. Backend Setup

```bash
cd backend
npm install
cp env.example .env
# Edit .env with your database configuration
npm run db:generate
npm run db:push
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
cp env.local.example .env.local
# Edit .env.local with your API URL
npm run dev
```

### 3. Database Migration

The database schema remains the same, so no migration is needed. The backend uses the same Prisma schema.

## 🔄 API Changes

### Before (Next.js Server Actions)

```typescript
// Direct database calls
const user = await db.user.create({ data: userData });
const users = await db.user.findMany();
```

### After (API Client)

```typescript
// HTTP API calls
const response = await apiClient.createUser(userData);
const response = await apiClient.getUsers(page, limit);
```

## 🛡️ Authentication Changes

### Before

```typescript
// Direct JWT verification in middleware
const session = await getCurrentSession();
```

### After

```typescript
// API call to verify session
const response = await apiClient.getCurrentUser();
```

## 📊 Benefits of Migration

### 1. **Separation of Concerns**

- Frontend focuses on UI/UX
- Backend handles business logic and data
- Clear API boundaries

### 2. **Scalability**

- Backend can be scaled independently
- Multiple frontend clients can use same API
- Better resource utilization

### 3. **Technology Flexibility**

- Frontend can be rebuilt with different frameworks
- Backend can be rebuilt with different languages
- Independent deployment cycles

### 4. **Testing**

- Backend API can be tested independently
- Frontend can be tested with mock APIs
- Better test isolation

### 5. **Security**

- Centralized authentication logic
- Better control over API access
- Easier to implement rate limiting

## 🔍 API Endpoints

### User Management

- `POST /api/users/signup` - Create user
- `POST /api/users/signin` - Sign in
- `GET /api/users` - List users (paginated)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Session Management

- `GET /api/sessions/me` - Get current user
- `POST /api/sessions` - Create session
- `DELETE /api/sessions/current` - Terminate current session
- `DELETE /api/sessions/all` - Terminate all sessions

## 🐳 Docker Deployment

### Development

```bash
docker-compose up -d
```

### Production

```bash
docker-compose -f docker-compose.yml up -d
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm run test
npm run test:e2e
```

## 🔧 Troubleshooting

### Common Issues

1. **CORS Errors**

   - Check FRONTEND_URL in backend .env
   - Ensure frontend is running on correct port

2. **Database Connection**

   - Verify DATABASE_URL in backend .env
   - Ensure PostgreSQL is running

3. **Authentication Issues**

   - Check JWT_SECRET is set
   - Verify token is being sent correctly

4. **API Client Errors**
   - Check NEXT_PUBLIC_API_URL in frontend .env.local
   - Ensure backend is running on correct port

## 📈 Performance Considerations

### Backend

- Use connection pooling for database
- Implement caching for frequently accessed data
- Add rate limiting for API endpoints

### Frontend

- Implement request caching
- Use optimistic updates
- Add loading states

## 🔒 Security Considerations

### Backend

- Validate all inputs
- Implement rate limiting
- Use HTTPS in production
- Secure database connections

### Frontend

- Sanitize user inputs
- Implement CSRF protection
- Use secure cookies

## Future Improvements

1. **API Versioning**

   - Implement API versioning strategy
   - Maintain backward compatibility

2. **Monitoring**

   - Add logging and monitoring
   - Implement health checks

3. **Caching**

   - Add Redis for session storage
   - Implement API response caching

4. **Documentation**
   - Generate API documentation
   - Add OpenAPI/Swagger specs

## 🤝 Support

If you encounter issues during migration:

1. Check the logs: `docker-compose logs -f`
2. Verify environment variables
3. Ensure all services are running
4. Check network connectivity between services

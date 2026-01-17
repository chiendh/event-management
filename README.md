# Full-Stack Next.js Application

A modern full-stack web application built with Next.js, TypeScript, Tailwind CSS, and Prisma ORM.

## Features

- **Next.js 15** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Prisma ORM** with PostgreSQL database
- **RESTful API routes** for data management
- Pre-configured database models (User, Post)

## Prerequisites

### Option 1: Local Development
- Node.js 18+ installed
- PostgreSQL database (local or cloud)

### Option 2: Docker Development (Recommended)
- Docker and Docker Compose installed

## Getting Started

You can run this application in two ways:

### Method 1: Using Docker (Recommended)

This is the easiest way to get started. Docker will handle everything including the database.

#### Production Mode

```bash
# Build and start all services (app + PostgreSQL)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

The application will be available at:
- **Local:** [http://localhost:3000](http://localhost:3000)
- **Network:** http://YOUR_IP:3000 (see [Network Access](#network-access) below)

#### Development Mode (Database Only)

If you want to run Next.js locally but use Docker for PostgreSQL:

```bash
# Start only PostgreSQL
docker-compose -f docker-compose.dev.yml up -d

# Install dependencies
npm install

# Run migrations
npx prisma migrate dev --name init

# Start the development server
npm run dev
```

#### With Prisma Studio

```bash
# Start PostgreSQL and Prisma Studio
docker-compose -f docker-compose.dev.yml --profile tools up -d

# Prisma Studio will be available at http://localhost:5555
```

### Method 2: Local Development (Without Docker)

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

Copy the example environment file:

```bash
cp .env.example .env
```

Update the `DATABASE_URL` in `.env` with your PostgreSQL connection string:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

For local development:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fullstack_app?schema=public"
```

### 3. Run Database Migrations

Create the database tables:

```bash
npx prisma migrate dev --name init
```

Generate Prisma Client:

```bash
npx prisma generate
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## API Endpoints

### Users

- `GET /api/users` - Fetch all users with their posts
- `POST /api/users` - Create a new user
  ```json
  {
    "email": "user@example.com",
    "name": "John Doe"
  }
  ```

### Posts

- `GET /api/posts` - Fetch all posts with author information
- `POST /api/posts` - Create a new post
  ```json
  {
    "title": "My First Post",
    "content": "This is the content",
    "authorId": "user-id-here",
    "published": true
  }
  ```

## Database Schema

### User Model
- `id` - Unique identifier
- `email` - User email (unique)
- `name` - User name (optional)
- `posts` - Related posts
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

### Post Model
- `id` - Unique identifier
- `title` - Post title
- `content` - Post content (optional)
- `published` - Publication status
- `authorId` - Reference to User
- `author` - Related user
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

## Prisma Studio

To view and edit your database in a GUI:

```bash
npx prisma studio
```

This will open Prisma Studio at [http://localhost:5555](http://localhost:5555)

## Project Structure

```
fullstack-app/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── users/
│   │   │   └── posts/
│   │   └── page.tsx          # Home page
│   └── lib/
│       └── prisma.ts         # Prisma client instance
├── .env                       # Environment variables (not in git)
├── .env.example              # Example environment variables
└── package.json
```

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Docker Deployment

### Docker Files Included

- `Dockerfile` - Multi-stage Docker build for production
- `docker-compose.yml` - Production setup with PostgreSQL
- `docker-compose.dev.yml` - Development setup with optional Prisma Studio
- `.dockerignore` - Optimized for smaller image sizes

### Building Docker Image Manually

```bash
# Build the image
docker build -t fullstack-app .

# Run the container (requires PostgreSQL)
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:password@host:5432/db" \
  fullstack-app
```

### Environment Variables for Docker

When using Docker Compose, set these in `docker-compose.yml`:

- `DATABASE_URL` - PostgreSQL connection string
- `NODE_ENV` - Set to `production`
- `HOSTNAME` - Set to `0.0.0.0` for network access

## Network Access

The application is configured to accept connections from other machines on your network, not just localhost.

### Finding Your Server IP

```bash
# Use the helper script
./get-server-ip.sh

# Or use Make
make network-info

# Manual methods
# Linux: ip addr show | grep 'inet '
# macOS: ifconfig | grep 'inet '
# Windows: ipconfig
```

### Accessing from Other Machines

Once you have your server IP (e.g., `192.168.1.100`):

- **Web App:** http://192.168.1.100:3000
- **PostgreSQL:** 192.168.1.100:5432
- **Prisma Studio:** http://192.168.1.100:5555

### Testing Network Connectivity

```bash
# Test from another machine
./test-connection.sh 192.168.1.100

# Or use Make
make test-connection IP=192.168.1.100
```

### Firewall Configuration

If you cannot connect from other machines, you may need to open ports:

**Linux (UFW):**
```bash
sudo ufw allow 3000/tcp
sudo ufw allow 5432/tcp
```

**CentOS/RHEL:**
```bash
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

For detailed network configuration, see [NETWORK_ACCESS.md](NETWORK_ACCESS.md)

### Docker Commands Reference

#### Using Make Commands (Recommended)

For easier Docker management, use the included Makefile:

```bash
# Show all available commands
make help

# Development commands
make dev              # Start PostgreSQL only for local development
make dev-studio       # Start PostgreSQL + Prisma Studio
make dev-down         # Stop development environment

# Production commands
make build            # Build Docker images
make up               # Start all services
make prod             # Build and start (combines build + up)
make down             # Stop all services
make logs             # View all logs
make logs-app         # View app logs only
make logs-db          # View database logs only
make restart          # Restart services
make clean            # Remove all containers and volumes

# Database commands
make migrate          # Run migrations in Docker
make migrate-dev      # Run migrations locally
make studio           # Open Prisma Studio locally
make backup-db        # Backup database to SQL file
make restore-db FILE=backup.sql  # Restore database from backup

# Utility commands
make status           # Show container status
make shell-app        # Open shell in app container
make shell-db         # Open PostgreSQL shell
```

#### Using Docker Compose Directly

```bash
# Start services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f app

# Restart services
docker-compose restart

# Stop and remove containers
docker-compose down

# Stop and remove containers with volumes (deletes database data)
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# Run database migrations in Docker
docker-compose exec app npx prisma migrate deploy
```

### Production Deployment Tips

1. **Use environment-specific compose files:**
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
   ```

2. **Set up proper secrets management** - Don't hardcode credentials

3. **Use volume backups** for PostgreSQL data:
   ```bash
   docker-compose exec postgres pg_dump -U postgres fullstack_app > backup.sql
   ```

4. **Monitor container health:**
   ```bash
   docker-compose ps
   docker stats
   ```


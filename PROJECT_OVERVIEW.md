# 📦 Full-Stack Next.js Application

## Project Information

- **Name:** fullstack-app
- **Version:** 1.0.0
- **Created:** 2026-01-17
- **Framework:** Next.js 15
- **Language:** TypeScript
- **Database:** PostgreSQL 16

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
# Start everything
docker-compose up -d

# Or use Make
make up

# Or use interactive script
./start.sh
```

**Access:**
- App: http://localhost:3000
- Network: http://YOUR_IP:3000 (run `make network-info`)

### Local Development

```bash
# Install dependencies
npm install

# Set up database (Docker)
make dev

# Run migrations
npx prisma migrate dev

# Start dev server
npm run dev
```

## 📂 Project Structure

```
fullstack-app/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── users/        # User endpoints
│   │   │   └── posts/        # Post endpoints
│   │   ├── page.tsx          # Home page
│   │   └── layout.tsx        # Root layout
│   └── lib/
│       └── prisma.ts         # Prisma client
│
├── prisma/
│   └── schema.prisma         # Database schema
│
├── public/                   # Static files
│
├── Docker Files
├── Dockerfile                # Production image
├── docker-compose.yml        # Production setup
├── docker-compose.dev.yml    # Development setup
├── docker-entrypoint.sh      # Container startup
│
├── Scripts
├── start.sh                  # Interactive startup
├── get-server-ip.sh          # Get server IP
├── test-connection.sh        # Test network connection
├── Makefile                  # Command shortcuts
│
├── Documentation
├── README.md                 # Main documentation
├── DOCKER_GUIDE_VI.md        # Docker guide (Vietnamese)
├── NETWORK_ACCESS.md         # Network configuration
├── GIT_GUIDE.md              # Git workflow guide
│
└── Configuration
    ├── next.config.ts        # Next.js config
    ├── tailwind.config.ts    # Tailwind config
    ├── tsconfig.json         # TypeScript config
    └── .env.example          # Environment template
```

## 🛠️ Technology Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React** - UI library

### Backend
- **Next.js API Routes** - RESTful API
- **Prisma ORM** - Database toolkit
- **PostgreSQL 16** - Relational database

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Make** - Task automation

### Development
- **ESLint** - Code linting
- **Git** - Version control

## ✨ Features

### Application Features
- ✅ Full-stack TypeScript
- ✅ RESTful API (Users, Posts)
- ✅ Database with Prisma ORM
- ✅ Responsive design
- ✅ Dark mode support

### Docker Features
- ✅ Multi-stage builds
- ✅ Production & development modes
- ✅ Network access from other machines
- ✅ Auto-restart on failure
- ✅ Health checks
- ✅ Volume persistence

### Developer Experience
- ✅ 30+ Make commands
- ✅ Interactive scripts
- ✅ Comprehensive documentation
- ✅ Hot reload in development
- ✅ Type safety everywhere

## 📋 Available Commands

### NPM Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Make Commands

```bash
# Docker
make build           # Build Docker images
make up              # Start all services
make down            # Stop all services
make restart         # Restart services
make logs            # View logs
make clean           # Remove everything

# Development
make dev             # Start dev database
make dev-studio      # Start database + Prisma Studio
make dev-down        # Stop dev environment

# Database
make migrate         # Run migrations (Docker)
make migrate-dev     # Run migrations (local)
make studio          # Open Prisma Studio
make backup-db       # Backup database
make restore-db      # Restore database

# Network
make network-info    # Show IP and network info
make test-connection # Test connection
make ports           # Show exposed ports

# Utility
make status          # Container status
make shell-app       # App shell
make shell-db        # Database shell
make help            # Show all commands
```

## 🔌 API Endpoints

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
  ```json
  {
    "email": "user@example.com",
    "name": "John Doe"
  }
  ```

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create post
  ```json
  {
    "title": "Post Title",
    "content": "Content here",
    "authorId": "user-id",
    "published": true
  }
  ```

## 🗄️ Database Schema

### User Model
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Post Model
```prisma
model Post {
  id        String   @id @default(cuid())
  title     String
  content   String?
  published Boolean  @default(false)
  authorId  String
  author    User     @relation(...)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## 🌐 Network Access

### Local Access
```
http://localhost:3000
```

### Network Access (Other Machines)

**Step 1: Get Server IP**
```bash
./get-server-ip.sh
# or
make network-info
```

**Step 2: Access from other machine**
```
http://192.168.x.x:3000
```

**Step 3: Test connection (optional)**
```bash
./test-connection.sh 192.168.x.x
# or
make test-connection IP=192.168.x.x
```

See [NETWORK_ACCESS.md](NETWORK_ACCESS.md) for details.

## 🔐 Environment Variables

### Development (.env)
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fullstack_app?schema=public"
```

### Production (docker-compose.yml)
```bash
DATABASE_URL="postgresql://postgres:postgres@postgres:5432/fullstack_app?schema=public"
NODE_ENV=production
HOSTNAME=0.0.0.0
```

Copy `.env.example` to `.env` and update values.

## 📚 Documentation

- **[README.md](README.md)** - Full documentation
- **[DOCKER_GUIDE_VI.md](DOCKER_GUIDE_VI.md)** - Docker guide (Vietnamese)
- **[NETWORK_ACCESS.md](NETWORK_ACCESS.md)** - Network configuration
- **[GIT_GUIDE.md](GIT_GUIDE.md)** - Git workflow
- **[NETWORK_COMPLETE.md](NETWORK_COMPLETE.md)** - Network quick start

## 🚢 Deployment

### Docker Deployment

```bash
# Build and start
make prod

# Or manually
docker-compose build
docker-compose up -d
```

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production
vercel --prod
```

See [Vercel deployment docs](https://nextjs.org/docs/deployment)

## 🔧 Development Workflow

### 1. Start Development

```bash
# Option A: Full Docker
make up

# Option B: Database only
make dev
npm run dev
```

### 2. Make Changes

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes...

# Run migrations if needed
npx prisma migrate dev
```

### 3. Commit Changes

```bash
git add .
git commit -m "feat: Add new feature"
```

### 4. Push & Deploy

```bash
git push -u origin feature/new-feature
# Create Pull Request
```

## 🧪 Testing

```bash
# Run linter
npm run lint

# Type check
npx tsc --noEmit

# Database operations
npx prisma studio
npx prisma db push
npx prisma migrate dev
```

## 🐛 Troubleshooting

### Docker Issues

```bash
# Restart everything
make restart

# View logs
make logs

# Clean and rebuild
make clean
make build
make up
```

### Database Issues

```bash
# Reset database
npx prisma migrate reset

# Generate Prisma client
npx prisma generate

# Check connection
npx prisma db pull
```

### Network Issues

```bash
# Check ports
make ports

# Test connection
make network-info
make test-connection IP=x.x.x.x

# Check firewall
sudo ufw status
```

See troubleshooting guides in documentation files.

## 📊 Project Stats

- **Total Files:** 50+
- **Lines of Code:** 3500+
- **API Endpoints:** 4
- **Database Models:** 2
- **Docker Services:** 2
- **Documentation Files:** 6
- **Scripts:** 4
- **Make Commands:** 30+

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

See [GIT_GUIDE.md](GIT_GUIDE.md) for Git workflow.

## 📝 License

MIT License - feel free to use this project for your own purposes.

## 👥 Authors

- **Initial Setup** - Created with Claude Code

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- Docker for containerization
- All open source contributors

## 📞 Support

- Check documentation in project root
- View logs: `make logs`
- Test connection: `make network-info`
- Run help: `make help`

---

**Made with ❤️ using Next.js, TypeScript, and Docker**

**Generated with [Claude Code](https://claude.com/claude-code) via [Happy](https://happy.engineering)**

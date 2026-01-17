# Hướng Dẫn Deploy với Docker

## Cách Sử Dụng Nhanh

### 1. Chạy Toàn Bộ Ứng Dụng với Docker (Đơn Giản Nhất)

```bash
# Khởi động tất cả services (Next.js + PostgreSQL)
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng services
docker-compose down
```

Ứng dụng sẽ chạy tại:
- **Local:** http://localhost:3000
- **Từ máy khác:** http://YOUR_IP:3000 (xem phần [Truy Cập Từ Máy Khác](#truy-cập-từ-máy-khác) bên dưới)

### 2. Chạy Chỉ Database với Docker, Code Chạy Local

```bash
# Khởi động PostgreSQL
docker-compose -f docker-compose.dev.yml up -d

# Cài đặt dependencies
npm install

# Chạy migrations
npx prisma migrate dev --name init

# Khởi động Next.js
npm run dev
```

### 3. Sử dụng Makefile (Khuyến Nghị)

```bash
# Xem tất cả lệnh có sẵn
make help

# Development
make dev              # Chạy PostgreSQL
make dev-studio       # Chạy PostgreSQL + Prisma Studio
make dev-down         # Dừng development environment

# Production
make build            # Build Docker images
make up               # Khởi động services
make down             # Dừng services
make logs             # Xem logs
make clean            # Xóa tất cả containers và volumes

# Database
make migrate          # Chạy migrations trong Docker
make backup-db        # Backup database
make studio           # Mở Prisma Studio
```

## Các File Docker

- **Dockerfile** - Build image cho production
- **docker-compose.yml** - Cấu hình production (app + PostgreSQL)
- **docker-compose.dev.yml** - Cấu hình development (chỉ PostgreSQL)
- **.dockerignore** - Loại trừ files không cần thiết
- **Makefile** - Shortcuts cho các lệnh Docker
- **docker-entrypoint.sh** - Script khởi động container

## Biến Môi Trường

### Development (.env)
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fullstack_app?schema=public"
```

### Production (docker-compose.yml)
```bash
DATABASE_URL="postgresql://postgres:postgres@postgres:5432/fullstack_app?schema=public"
```

## Truy Cập Từ Máy Khác

Ứng dụng đã được cấu hình để có thể truy cập từ các máy khác trong mạng LAN, không chỉ localhost.

### Tìm IP Của Server

```bash
# Sử dụng script helper
./get-server-ip.sh

# Hoặc dùng Make
make network-info

# Cách thủ công
# Linux:
ip addr show | grep 'inet ' | grep -v 127.0.0.1

# macOS:
ifconfig | grep 'inet ' | grep -v 127.0.0.1

# Windows:
ipconfig
```

### Truy Cập Từ Máy Khác

Giả sử IP của server là `192.168.1.100`:

- **Web App:** http://192.168.1.100:3000
- **PostgreSQL:** 192.168.1.100:5432
- **Prisma Studio:** http://192.168.1.100:5555

### Kiểm Tra Kết Nối

```bash
# Test từ máy khác
./test-connection.sh 192.168.1.100

# Hoặc dùng Make
make test-connection IP=192.168.1.100

# Kiểm tra ports đang mở
make ports
```

### Cấu Hình Firewall (Nếu Cần)

**Ubuntu/Debian:**
```bash
# Mở port 3000
sudo ufw allow 3000/tcp

# Kiểm tra
sudo ufw status
```

**CentOS/RHEL:**
```bash
# Mở port 3000
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

**Windows:**
```powershell
# Mở port trong Windows Firewall
New-NetFirewallRule -DisplayName "Next.js App" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

Xem chi tiết tại: [NETWORK_ACCESS.md](NETWORK_ACCESS.md)

## Troubleshooting

### Port đã được sử dụng
```bash
# Kiểm tra port đang chạy
docker ps

# Dừng tất cả containers
docker-compose down
```

### Database connection error
```bash
# Kiểm tra PostgreSQL đã chạy chưa
docker-compose ps

# Xem logs của PostgreSQL
docker-compose logs postgres
```

### Rebuild lại containers
```bash
# Xóa và build lại từ đầu
make clean
make build
make up
```

## Production Deployment

### 1. Build và Deploy

```bash
# Build images
make build

# Khởi động production
make up

# Kiểm tra status
make status
```

### 2. Backup Database

```bash
# Backup
make backup-db

# Restore
make restore-db FILE=backup_20240117.sql
```

### 3. Xem Logs

```bash
# Tất cả logs
make logs

# Chỉ app logs
make logs-app

# Chỉ database logs
make logs-db
```

## Tips

1. **Sử dụng Makefile** - Dễ nhớ và nhanh hơn
2. **Development mode** - Chạy database trong Docker, code ở local để hot reload
3. **Backup thường xuyên** - Sử dụng `make backup-db`
4. **Monitor resources** - Sử dụng `docker stats` để kiểm tra CPU/Memory

## Cấu Trúc Project

```
fullstack-app/
├── Dockerfile                 # Docker image definition
├── docker-compose.yml         # Production setup
├── docker-compose.dev.yml     # Development setup
├── Makefile                   # Command shortcuts
├── .dockerignore             # Exclude files from Docker
├── docker-entrypoint.sh      # Container startup script
├── prisma/
│   └── schema.prisma         # Database schema
├── src/
│   ├── app/
│   │   ├── api/             # API routes
│   │   └── page.tsx         # Home page
│   └── lib/
│       └── prisma.ts        # Prisma client
└── .env                      # Environment variables
```

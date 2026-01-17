# Network Access Configuration Guide

## Overview

Dự án này đã được cấu hình để cho phép truy cập từ các máy khác qua mạng LAN/WAN, không chỉ localhost.

## Cấu Hình Đã Thực Hiện

### 1. Docker Port Binding
Tất cả các services đã được cấu hình để bind vào `0.0.0.0` (tất cả network interfaces):

```yaml
# docker-compose.yml
ports:
  - "0.0.0.0:3000:3000"  # Next.js App
  - "0.0.0.0:5432:5432"  # PostgreSQL
```

### 2. Next.js Configuration
Dockerfile đã có environment variables:
```dockerfile
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000
```

### 3. Docker Networks
Đã tạo custom bridge network cho containers giao tiếp với nhau:
```yaml
networks:
  fullstack-network:
    driver: bridge
```

## Cách Truy Cập Từ Máy Khác

### Bước 1: Khởi Động Application
```bash
# Sử dụng Docker Compose
docker-compose up -d

# Hoặc sử dụng Make
make up
```

### Bước 2: Tìm IP Address Của Server

**Trên Linux:**
```bash
# Tìm IP của máy chủ
ip addr show | grep -oP '(?<=inet\s)\d+(\.\d+){3}' | grep -v 127.0.0.1

# Hoặc
hostname -I
```

**Trên macOS:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Trên Windows:**
```bash
ipconfig
```

### Bước 3: Truy Cập Từ Máy Khác

Giả sử IP của server là `192.168.1.100`:

- **Next.js App:** http://192.168.1.100:3000
- **PostgreSQL:** 192.168.1.100:5432
- **Prisma Studio:** http://192.168.1.100:5555 (nếu đang chạy)

## Kiểm Tra Kết Nối

### 1. Kiểm Tra Port Đang Lắng Nghe

```bash
# Kiểm tra port 3000
sudo netstat -tlnp | grep 3000

# Hoặc sử dụng ss
sudo ss -tlnp | grep 3000

# Kiểm tra tất cả ports của Docker
docker ps --format "table {{.Names}}\t{{.Ports}}"
```

### 2. Test Từ Máy Khác

```bash
# Ping server
ping 192.168.1.100

# Test port với telnet
telnet 192.168.1.100 3000

# Test port với nc (netcat)
nc -zv 192.168.1.100 3000

# Test HTTP với curl
curl http://192.168.1.100:3000
```

## Firewall Configuration

### Linux (UFW)
```bash
# Cho phép port 3000
sudo ufw allow 3000/tcp

# Cho phép port 5432 (PostgreSQL)
sudo ufw allow 5432/tcp

# Cho phép port 5555 (Prisma Studio)
sudo ufw allow 5555/tcp

# Kiểm tra status
sudo ufw status
```

### Linux (iptables)
```bash
# Cho phép port 3000
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT

# Lưu rules
sudo iptables-save
```

### CentOS/RHEL (firewalld)
```bash
# Cho phép port 3000
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload

# Kiểm tra
sudo firewall-cmd --list-ports
```

### Windows
```powershell
# Mở port 3000 trong Windows Firewall
New-NetFirewallRule -DisplayName "Next.js App" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

## Security Considerations

### 1. Production Setup

Đối với production, nên sử dụng reverse proxy (nginx/Caddy):

```nginx
# nginx config example
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 2. Database Access

**⚠️ Cảnh báo:** Không expose PostgreSQL port (5432) ra internet trong production!

Để bảo mật hơn:

```yaml
# docker-compose.yml - Chỉ expose postgres trong internal network
postgres:
  # Bỏ hoặc comment dòng này trong production
  # ports:
  #   - "0.0.0.0:5432:5432"

  # App vẫn có thể kết nối qua internal network
  networks:
    - fullstack-network
```

### 3. Environment Variables

Đổi password mặc định trong production:

```yaml
environment:
  POSTGRES_USER: custom_user
  POSTGRES_PASSWORD: strong_password_here
  POSTGRES_DB: fullstack_app
```

## Testing External Access

### Script Để Test Connectivity

Tạo file `test-connection.sh`:

```bash
#!/bin/bash

SERVER_IP="$1"
PORT="${2:-3000}"

if [ -z "$SERVER_IP" ]; then
    echo "Usage: ./test-connection.sh <server-ip> [port]"
    echo "Example: ./test-connection.sh 192.168.1.100 3000"
    exit 1
fi

echo "Testing connection to $SERVER_IP:$PORT"
echo "======================================="

# Test ping
echo -n "Ping test: "
if ping -c 1 -W 2 $SERVER_IP &> /dev/null; then
    echo "✓ Success"
else
    echo "✗ Failed"
fi

# Test port
echo -n "Port $PORT test: "
if nc -zv -w 2 $SERVER_IP $PORT 2>&1 | grep -q succeeded; then
    echo "✓ Open"
else
    echo "✗ Closed"
fi

# Test HTTP
echo -n "HTTP test: "
if curl -s -o /dev/null -w "%{http_code}" http://$SERVER_IP:$PORT | grep -q 200; then
    echo "✓ Working"
else
    echo "✗ Not working"
fi

echo "======================================="
```

Sử dụng:
```bash
chmod +x test-connection.sh
./test-connection.sh 192.168.1.100 3000
```

## Troubleshooting

### Vấn Đề: Không Kết Nối Được Từ Máy Khác

1. **Kiểm tra Docker đang chạy:**
   ```bash
   docker ps
   ```

2. **Kiểm tra port binding:**
   ```bash
   docker port fullstack-app
   # Output: 3000/tcp -> 0.0.0.0:3000
   ```

3. **Kiểm tra firewall:**
   ```bash
   sudo ufw status
   sudo iptables -L -n | grep 3000
   ```

4. **Kiểm tra network connectivity:**
   ```bash
   # Từ máy server
   curl http://localhost:3000

   # Từ máy khác
   curl http://SERVER_IP:3000
   ```

### Vấn Đề: Connection Refused

```bash
# Restart Docker containers
docker-compose restart

# Hoặc rebuild
docker-compose down
docker-compose up -d --build
```

### Vấn Đề: Timeout

- Kiểm tra firewall rules
- Kiểm tra router/network settings
- Đảm bảo máy client và server cùng network hoặc có route đến nhau

## Quick Reference

| Service | Port | Local URL | External URL (example) |
|---------|------|-----------|------------------------|
| Next.js | 3000 | http://localhost:3000 | http://192.168.1.100:3000 |
| PostgreSQL | 5432 | localhost:5432 | 192.168.1.100:5432 |
| Prisma Studio | 5555 | http://localhost:5555 | http://192.168.1.100:5555 |

## Docker Network Commands

```bash
# Xem networks
docker network ls

# Inspect network
docker network inspect fullstack-network

# Xem IP của containers
docker inspect -f '{{range.NetworkSettings.Networks}}{{.IPAddress}}{{end}}' fullstack-app
```

## Additional Configuration

### Cho Phép Specific IP Only

Nếu chỉ muốn cho phép một số IP cụ thể:

```yaml
# docker-compose.yml
ports:
  - "192.168.1.0/24:3000:3000"  # Chỉ cho phép subnet 192.168.1.x
```

### Sử Dụng Host Network Mode

**⚠️ Lưu ý:** Chỉ hoạt động trên Linux

```yaml
# docker-compose.yml
app:
  network_mode: "host"
  # Không cần ports mapping khi dùng host mode
```

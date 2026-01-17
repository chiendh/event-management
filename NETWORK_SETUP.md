# Network Configuration Summary

## ✅ Cấu Hình Đã Hoàn Thành

Dự án đã được cấu hình hoàn toàn để có thể truy cập từ các máy khác qua mạng LAN/WAN.

## Thay Đổi Đã Thực Hiện

### 1. Docker Compose Configuration

**docker-compose.yml:**
```yaml
ports:
  - "0.0.0.0:3000:3000"  # Next.js - bind to all interfaces
  - "0.0.0.0:5432:5432"  # PostgreSQL - bind to all interfaces

environment:
  - HOSTNAME=0.0.0.0
  - PORT=3000

networks:
  fullstack-network:     # Custom bridge network
    driver: bridge
```

**docker-compose.dev.yml:**
```yaml
ports:
  - "0.0.0.0:5432:5432"  # PostgreSQL
  - "0.0.0.0:5555:5555"  # Prisma Studio

networks:
  fullstack-dev-network:
    driver: bridge
```

### 2. Dockerfile

```dockerfile
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000
EXPOSE 3000
```

### 3. Next.js Configuration

File `next.config.ts` đã có:
```typescript
output: 'standalone'  // For Docker deployment
```

## Files Mới Được Tạo

1. **NETWORK_ACCESS.md** - Hướng dẫn chi tiết về network configuration
2. **get-server-ip.sh** - Script để lấy IP của server
3. **test-connection.sh** - Script để test kết nối từ máy khác
4. **Makefile** - Đã thêm network commands:
   - `make network-info` - Hiển thị thông tin network
   - `make test-connection IP=x.x.x.x` - Test connection
   - `make network-inspect` - Inspect Docker network
   - `make ports` - Hiển thị tất cả ports

## Cách Sử Dụng

### Bước 1: Khởi Động Application

```bash
# Sử dụng Make
make up

# Hoặc Docker Compose
docker-compose up -d
```

### Bước 2: Tìm IP Của Server

```bash
# Cách 1: Sử dụng script
./get-server-ip.sh

# Cách 2: Sử dụng Make
make network-info

# Cách 3: Thủ công
ip addr show | grep 'inet ' | grep -v 127.0.0.1
```

### Bước 3: Truy Cập Từ Máy Khác

Giả sử IP server là `192.168.1.100`:

- **Web Application:** http://192.168.1.100:3000
- **API Endpoints:**
  - GET http://192.168.1.100:3000/api/users
  - GET http://192.168.1.100:3000/api/posts
- **Prisma Studio:** http://192.168.1.100:5555 (nếu chạy)

### Bước 4: Test Kết Nối

```bash
# Từ máy khác
./test-connection.sh 192.168.1.100

# Hoặc
make test-connection IP=192.168.1.100
```

## Ports Được Expose

| Service | Port | Protocol | Bind Address |
|---------|------|----------|--------------|
| Next.js | 3000 | TCP | 0.0.0.0 |
| PostgreSQL | 5432 | TCP | 0.0.0.0 |
| Prisma Studio | 5555 | TCP | 0.0.0.0 |

## Firewall Configuration

Nếu không kết nối được, cần mở ports trong firewall:

### Linux (UFW)
```bash
sudo ufw allow 3000/tcp
sudo ufw allow 5432/tcp
sudo ufw allow 5555/tcp
```

### CentOS/RHEL
```bash
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --permanent --add-port=5432/tcp
sudo firewall-cmd --reload
```

### Windows
```powershell
New-NetFirewallRule -DisplayName "Next.js" -LocalPort 3000 -Protocol TCP -Action Allow
```

## Security Notes

### ⚠️ Production Security

1. **Không expose PostgreSQL ra internet trong production:**
   ```yaml
   # Comment out trong production
   # ports:
   #   - "0.0.0.0:5432:5432"
   ```

2. **Sử dụng reverse proxy (nginx/Caddy) cho production:**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

3. **Đổi database credentials mặc định:**
   ```yaml
   environment:
     POSTGRES_USER: secure_user
     POSTGRES_PASSWORD: strong_password_here
   ```

4. **Sử dụng HTTPS với SSL/TLS certificate**

5. **Cấu hình firewall chặn truy cập không mong muốn**

## Network Topology

```
┌─────────────────────────────────────────────┐
│           External Network (LAN/WAN)        │
│                                             │
│  Client Device (192.168.1.x)               │
└──────────────────┬──────────────────────────┘
                   │
                   │ HTTP/TCP
                   ▼
┌─────────────────────────────────────────────┐
│         Server (192.168.1.100)              │
│                                             │
│  ┌──────────────────────────────────────┐  │
│  │  Docker Host (0.0.0.0:3000)         │  │
│  │                                      │  │
│  │  ┌────────────────────────────────┐ │  │
│  │  │   Bridge Network               │ │  │
│  │  │   (fullstack-network)          │ │  │
│  │  │                                 │ │  │
│  │  │  ┌──────────┐   ┌───────────┐ │ │  │
│  │  │  │ Next.js  │   │PostgreSQL │ │ │  │
│  │  │  │   App    │───│    DB     │ │ │  │
│  │  │  │  :3000   │   │  :5432    │ │ │  │
│  │  │  └──────────┘   └───────────┘ │ │  │
│  │  │                                 │ │  │
│  │  └────────────────────────────────┘ │  │
│  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## Verification Checklist

- [x] Docker containers bind to 0.0.0.0
- [x] Next.js HOSTNAME set to 0.0.0.0
- [x] Docker network created (bridge mode)
- [x] Ports exposed properly
- [x] Scripts created for testing
- [x] Documentation complete
- [ ] Firewall rules configured (user action)
- [ ] Tested from external machine (user action)

## Quick Commands Reference

```bash
# Show network info
make network-info

# Test connection
make test-connection IP=192.168.1.100

# View ports
make ports

# Inspect network
make network-inspect

# View logs
make logs

# Restart services
make restart
```

## Troubleshooting

### Problem: Cannot connect from other machines

1. Check if Docker is running:
   ```bash
   docker ps
   ```

2. Verify port binding:
   ```bash
   docker port fullstack-app
   # Should show: 3000/tcp -> 0.0.0.0:3000
   ```

3. Check firewall:
   ```bash
   sudo ufw status
   ```

4. Test locally first:
   ```bash
   curl http://localhost:3000
   ```

5. Test from server:
   ```bash
   curl http://SERVER_IP:3000
   ```

### Problem: Connection timeout

- Check firewall rules
- Verify same network or routing between machines
- Check if ISP blocks certain ports

### Problem: Connection refused

- Restart Docker containers:
  ```bash
  make restart
  ```
- Check logs:
  ```bash
  make logs
  ```

## Additional Resources

- [NETWORK_ACCESS.md](NETWORK_ACCESS.md) - Detailed network guide
- [DOCKER_GUIDE_VI.md](DOCKER_GUIDE_VI.md) - Vietnamese Docker guide
- [README.md](README.md) - Main documentation

## Contact & Support

Nếu gặp vấn đề, kiểm tra:
1. Docker logs: `make logs`
2. Network connectivity: `make test-connection IP=x.x.x.x`
3. Firewall settings
4. Port bindings: `make ports`

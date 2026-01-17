#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SERVER_IP="$1"
PORT="${2:-3000}"

if [ -z "$SERVER_IP" ]; then
    echo -e "${RED}Error: Server IP is required${NC}"
    echo ""
    echo "Usage: $0 <server-ip> [port]"
    echo "Example: $0 192.168.1.100 3000"
    echo ""
    echo "To find your server IP:"
    echo "  Linux/macOS: ip addr show | grep 'inet ' | grep -v 127.0.0.1"
    echo "  Windows: ipconfig"
    exit 1
fi

echo -e "${BLUE}=======================================${NC}"
echo -e "${BLUE}  Network Connection Test${NC}"
echo -e "${BLUE}=======================================${NC}"
echo ""
echo -e "Testing: ${YELLOW}http://$SERVER_IP:$PORT${NC}"
echo ""

# Test 1: Ping
echo -n "1. Ping test: "
if command -v ping &> /dev/null; then
    if ping -c 1 -W 2 $SERVER_IP &> /dev/null; then
        echo -e "${GREEN}✓ Success${NC}"
    else
        echo -e "${RED}✗ Failed${NC}"
        echo "   Cannot reach server. Check network connection."
    fi
else
    echo -e "${YELLOW}⚠ Ping command not found${NC}"
fi

# Test 2: Port check
echo -n "2. Port $PORT test: "
if command -v nc &> /dev/null; then
    if timeout 3 nc -zv $SERVER_IP $PORT 2>&1 | grep -q -e succeeded -e open; then
        echo -e "${GREEN}✓ Open${NC}"
    else
        echo -e "${RED}✗ Closed or filtered${NC}"
        echo "   Port $PORT is not accessible. Check firewall settings."
    fi
elif command -v telnet &> /dev/null; then
    if timeout 3 telnet $SERVER_IP $PORT 2>&1 | grep -q Connected; then
        echo -e "${GREEN}✓ Open${NC}"
    else
        echo -e "${RED}✗ Closed or filtered${NC}"
    fi
else
    echo -e "${YELLOW}⚠ nc/telnet command not found${NC}"
fi

# Test 3: HTTP request
echo -n "3. HTTP test: "
if command -v curl &> /dev/null; then
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 5 http://$SERVER_IP:$PORT 2>/dev/null)
    if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "304" ]; then
        echo -e "${GREEN}✓ Working (HTTP $HTTP_CODE)${NC}"
    elif [ -z "$HTTP_CODE" ]; then
        echo -e "${RED}✗ Connection failed${NC}"
    else
        echo -e "${YELLOW}⚠ Received HTTP $HTTP_CODE${NC}"
    fi
else
    echo -e "${YELLOW}⚠ curl command not found${NC}"
fi

# Test 4: Response time
echo -n "4. Response time: "
if command -v curl &> /dev/null; then
    RESPONSE_TIME=$(curl -s -o /dev/null -w "%{time_total}" --connect-timeout 5 http://$SERVER_IP:$PORT 2>/dev/null)
    if [ -n "$RESPONSE_TIME" ]; then
        echo -e "${GREEN}${RESPONSE_TIME}s${NC}"
    else
        echo -e "${RED}✗ No response${NC}"
    fi
else
    echo -e "${YELLOW}⚠ curl command not found${NC}"
fi

echo ""
echo -e "${BLUE}=======================================${NC}"
echo ""

# Docker specific tests if running on the same machine
if [ "$SERVER_IP" = "localhost" ] || [ "$SERVER_IP" = "127.0.0.1" ]; then
    echo -e "${YELLOW}Local testing detected. Running Docker checks...${NC}"
    echo ""

    if command -v docker &> /dev/null; then
        echo "Docker containers status:"
        docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep fullstack

        echo ""
        echo "Port bindings:"
        docker port fullstack-app 2>/dev/null || echo "Container 'fullstack-app' not found"
    fi
fi

echo ""
echo "Troubleshooting tips:"
echo "  1. Make sure Docker containers are running: docker ps"
echo "  2. Check firewall: sudo ufw status (Linux)"
echo "  3. Verify port binding: docker port fullstack-app"
echo "  4. View logs: docker logs fullstack-app"
echo ""

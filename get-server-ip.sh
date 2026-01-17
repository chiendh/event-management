#!/bin/bash

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=======================================${NC}"
echo -e "${BLUE}  Server Network Information${NC}"
echo -e "${BLUE}=======================================${NC}"
echo ""

# Get OS type
OS_TYPE=$(uname -s)

echo -e "${YELLOW}Network Interfaces:${NC}"
echo ""

case "$OS_TYPE" in
    Linux*)
        # Linux
        if command -v ip &> /dev/null; then
            ip addr show | grep -E '^[0-9]+:|inet ' | while read line; do
                if [[ $line =~ ^[0-9]+: ]]; then
                    echo -e "${GREEN}$line${NC}"
                else
                    echo "  $line"
                fi
            done
        else
            ifconfig | grep -E '^[a-z]|inet '
        fi
        ;;
    Darwin*)
        # macOS
        ifconfig | grep -E '^[a-z]|inet ' | grep -v inet6
        ;;
    *)
        echo "Unknown OS: $OS_TYPE"
        ;;
esac

echo ""
echo -e "${YELLOW}Recommended IP addresses for external access:${NC}"
echo ""

# Extract main IP addresses
if command -v ip &> /dev/null; then
    # Linux with ip command
    IPs=$(ip addr show | grep 'inet ' | grep -v '127.0.0.1' | awk '{print $2}' | cut -d/ -f1)
else
    # macOS or Linux with ifconfig
    IPs=$(ifconfig | grep 'inet ' | grep -v '127.0.0.1' | awk '{print $2}')
fi

if [ -z "$IPs" ]; then
    echo -e "${RED}No external IP addresses found${NC}"
else
    for IP in $IPs; do
        echo -e "  ${GREEN}http://$IP:3000${NC}"
    done
fi

echo ""
echo -e "${YELLOW}Docker Containers:${NC}"
echo ""

if command -v docker &> /dev/null; then
    if docker ps | grep -q fullstack; then
        docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep -E "NAMES|fullstack"
        echo ""
        echo -e "${GREEN}✓ Application is running${NC}"
    else
        echo -e "${YELLOW}⚠ No fullstack containers running${NC}"
        echo "  Start with: docker-compose up -d"
    fi
else
    echo "Docker is not installed or not in PATH"
fi

echo ""
echo -e "${BLUE}=======================================${NC}"
echo ""
echo "Usage examples:"
echo "  Local access:    http://localhost:3000"
echo "  Network access:  http://YOUR_IP:3000"
echo ""
echo "Test connection from another machine:"
echo "  ./test-connection.sh YOUR_IP 3000"
echo ""

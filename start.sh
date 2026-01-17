#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "========================================"
echo "  Full-Stack Next.js App - Quick Start  "
echo "========================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Error: Docker is not installed${NC}"
    echo "Please install Docker from: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}Error: Docker Compose is not installed${NC}"
    echo "Please install Docker Compose from: https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✓ Docker and Docker Compose are installed${NC}"
echo ""

# Menu
echo "Choose how you want to run the application:"
echo ""
echo "1) Full Docker (Production) - Run everything in Docker"
echo "2) Development Mode - Run only PostgreSQL in Docker, Next.js locally"
echo "3) Stop all services"
echo "4) Clean everything (remove containers and volumes)"
echo ""
read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo ""
        echo -e "${YELLOW}Starting Full Docker mode...${NC}"
        echo ""
        docker-compose build
        docker-compose up -d
        echo ""
        echo -e "${GREEN}✓ Application started successfully!${NC}"
        echo -e "${GREEN}✓ Access your app at: http://localhost:3000${NC}"
        echo ""
        echo "Useful commands:"
        echo "  - View logs: docker-compose logs -f"
        echo "  - Stop: docker-compose down"
        echo "  - Or use: make logs, make down"
        ;;
    2)
        echo ""
        echo -e "${YELLOW}Starting Development mode...${NC}"
        echo ""
        docker-compose -f docker-compose.dev.yml up -d
        echo ""
        echo -e "${GREEN}✓ PostgreSQL started successfully!${NC}"
        echo ""
        echo "Next steps:"
        echo "  1. Install dependencies: npm install"
        echo "  2. Run migrations: npx prisma migrate dev"
        echo "  3. Start Next.js: npm run dev"
        echo ""
        echo "Or use Make commands:"
        echo "  make dev        # Start PostgreSQL"
        echo "  make migrate-dev # Run migrations"
        ;;
    3)
        echo ""
        echo -e "${YELLOW}Stopping all services...${NC}"
        docker-compose down
        docker-compose -f docker-compose.dev.yml down
        echo ""
        echo -e "${GREEN}✓ All services stopped${NC}"
        ;;
    4)
        echo ""
        echo -e "${RED}Warning: This will delete all containers and database data!${NC}"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" = "yes" ]; then
            echo ""
            echo -e "${YELLOW}Cleaning everything...${NC}"
            docker-compose down -v
            docker-compose -f docker-compose.dev.yml down -v
            echo ""
            echo -e "${GREEN}✓ Everything cleaned${NC}"
        else
            echo "Cancelled."
        fi
        ;;
    *)
        echo ""
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""
echo "========================================"

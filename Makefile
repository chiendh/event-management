.PHONY: help build up down logs restart clean dev dev-down prod network-info test-connection

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

build: ## Build Docker images
	docker-compose build --no-cache

up: ## Start all services (production mode)
	docker-compose up -d
	@echo "Application is running at http://localhost:3000"
	@echo ""
	@echo "To access from other machines, run: make network-info"

down: ## Stop all services
	docker-compose down

logs: ## View logs from all services
	docker-compose logs -f

logs-app: ## View logs from app only
	docker-compose logs -f app

logs-db: ## View logs from database only
	docker-compose logs -f postgres

restart: ## Restart all services
	docker-compose restart

clean: ## Stop and remove all containers, networks, and volumes
	docker-compose down -v
	@echo "All containers, networks, and volumes have been removed"

dev: ## Start development environment (PostgreSQL only)
	docker-compose -f docker-compose.dev.yml up -d
	@echo "PostgreSQL is running at localhost:5432"
	@echo "Run 'npm run dev' to start the Next.js development server"

dev-studio: ## Start development environment with Prisma Studio
	docker-compose -f docker-compose.dev.yml --profile tools up -d
	@echo "PostgreSQL is running at localhost:5432"
	@echo "Prisma Studio is running at http://localhost:5555"

dev-down: ## Stop development environment
	docker-compose -f docker-compose.dev.yml down

prod: build up ## Build and start production environment

status: ## Show status of all containers
	docker-compose ps

migrate: ## Run database migrations
	docker-compose exec app npx prisma migrate deploy

migrate-dev: ## Run database migrations in development
	npx prisma migrate dev

studio: ## Open Prisma Studio (local)
	npx prisma studio

backup-db: ## Backup PostgreSQL database
	docker-compose exec postgres pg_dump -U postgres fullstack_app > backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "Database backup created"

restore-db: ## Restore PostgreSQL database (Usage: make restore-db FILE=backup.sql)
	@if [ -z "$(FILE)" ]; then echo "Error: Please specify FILE=backup.sql"; exit 1; fi
	docker-compose exec -T postgres psql -U postgres fullstack_app < $(FILE)
	@echo "Database restored from $(FILE)"

shell-app: ## Open shell in app container
	docker-compose exec app sh

shell-db: ## Open PostgreSQL shell
	docker-compose exec postgres psql -U postgres fullstack_app

network-info: ## Show network information and access URLs
	@./get-server-ip.sh

test-connection: ## Test connection (Usage: make test-connection IP=192.168.1.100)
	@if [ -z "$(IP)" ]; then \
		echo "Usage: make test-connection IP=<server-ip>"; \
		echo "Example: make test-connection IP=192.168.1.100"; \
	else \
		./test-connection.sh $(IP); \
	fi

network-inspect: ## Inspect Docker network configuration
	@echo "Docker Networks:"
	@docker network ls | grep fullstack
	@echo ""
	@echo "Network Details:"
	@docker network inspect fullstack-network 2>/dev/null || echo "Network 'fullstack-network' not found"
	@echo ""
	@echo "Container IPs:"
	@docker inspect -f '{{.Name}}: {{range.NetworkSettings.Networks}}{{.IPAddress}}{{end}}' $$(docker ps -q) 2>/dev/null | grep fullstack

ports: ## Show all exposed ports
	@docker ps --format "table {{.Names}}\t{{.Ports}}" | grep fullstack

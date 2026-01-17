#!/bin/sh
set -e

echo "Starting application..."

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL..."
until nc -z -v -w30 postgres 5432; do
  echo "Waiting for database connection..."
  sleep 1
done
echo "PostgreSQL is up and running!"

# Run Prisma migrations
echo "Running database migrations..."
npx prisma migrate deploy

# Generate Prisma Client
echo "Generating Prisma Client..."
npx prisma generate

echo "Starting Next.js server..."
exec "$@"

.PHONY: help dev build start lint test db-migrate db-seed docker-up docker-down

help:
	@echo "Available commands:"
	@echo "  make dev          - Start development server"
	@echo "  make build        - Build production bundle"
	@echo "  make start        - Start production server"
	@echo "  make lint         - Run ESLint"
	@echo "  make test         - Run tests"
	@echo "  make db-migrate   - Run database migrations"
	@echo "  make db-seed      - Seed database"
	@echo "  make docker-up    - Start with Docker Compose"
	@echo "  make docker-down  - Stop Docker Compose"

dev:
	npm run dev

build:
	npm run build

start:
	npm run start

lint:
	npm run lint

test:
	npm run test

db-migrate:
	npm run db:migrate

db-seed:
	npm run db:seed

docker-up:
	docker-compose up --build

docker-down:
	docker-compose down

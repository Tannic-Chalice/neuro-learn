.PHONY: help build up down logs migrate shell backend-shell frontend-shell

help:
	@echo "OS Playground - Docker Commands"
	@echo "================================"
	@echo "make build           - Build all Docker images"
	@echo "make build-executors - Build executor images only"
	@echo "make up              - Start all services"
	@echo "make down            - Stop all services"
	@echo "make logs            - View all logs"
	@echo "make migrate         - Run Django migrations"
	@echo "make shell           - Django shell"
	@echo "make backend-shell   - Backend container shell"
	@echo "make frontend-shell  - Frontend container shell"
	@echo "make test            - Run tests"

build:
	cd docker && docker-compose build

build-executors:
	cd docker && \
	docker build -f Dockerfile.executor.c -t os-playground-c:latest . && \
	docker build -f Dockerfile.executor.python -t os-playground-python:latest . && \
	docker build -f Dockerfile.executor.java -t os-playground-java:latest .

up:
	cd docker && docker-compose up -d

down:
	cd docker && docker-compose down

logs:
	cd docker && docker-compose logs -f

migrate:
	cd docker && docker-compose exec backend python manage.py migrate

shell:
	cd docker && docker-compose exec backend python manage.py shell

backend-shell:
	cd docker && docker-compose exec backend bash

frontend-shell:
	cd docker && docker-compose exec frontend sh

test:
	cd docker && docker-compose exec backend python manage.py test

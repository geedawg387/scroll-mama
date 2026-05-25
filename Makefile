# Optional — for Linux/macOS or Windows with `make` installed.
# On Windows, use scripts\verify.ps1, scripts\docs.ps1, scripts\dev-*.ps1 instead.

.PHONY: help verify docs dev-web dev-backend build-web build-backend validate-config

ROOT := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
CONFIG := $(ROOT)config/example.yaml
SCHEMA := $(ROOT)docs/config/schema.json

help:
	@echo scroll-mama — available targets:
	@echo   make verify        — validate config, run Go tests, build web
	@echo   make docs          — serve HTML docs at http://localhost:8765
	@echo   make dev-web       — Vite dev server
	@echo   make dev-backend   — Go API stub on :8080
	@echo   make build-web     — production web build
	@echo   make build-backend — compile Go binary

verify: validate-config
	cd backend && go mod tidy && go test ./...
	cd web && npm install && npm run build

validate-config:
	@python "$(ROOT)scripts/validate_config.py" "$(CONFIG)" "$(SCHEMA)"

docs:
	@echo Serving docs at http://localhost:8765
	@cd docs && python -m http.server 8765

dev-web:
	cd web && npm run dev

dev-backend:
	cd backend && go run ./cmd/scroll-mama serve

build-web:
	cd web && npm ci && npm run build

build-backend:
	cd backend && go build -o bin/scroll-mama ./cmd/scroll-mama

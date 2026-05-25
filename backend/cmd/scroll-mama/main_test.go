package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/scroll-mama/scroll-mama/backend/internal/api"
	"github.com/scroll-mama/scroll-mama/backend/internal/config"
	"github.com/scroll-mama/scroll-mama/backend/internal/provider"
)

func TestHealthHandler(t *testing.T) {
	cfgPath := filepath.Join("..", "..", "..", "config", "example.yaml")
	cfg, root, err := config.Load(cfgPath)
	if err != nil {
		t.Fatal(err)
	}
	srv := &api.Server{
		Provider: &provider.FileProvider{Config: cfg, Root: root},
		Version:  version,
	}

	r := chi.NewRouter()
	r.Use(middleware.Recoverer)
	r.Get("/api/health", srv.Health)

	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", rec.Code)
	}
	var body map[string]string
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatal(err)
	}
	if body["status"] != "ok" {
		t.Fatalf("status field = %q", body["status"])
	}
	if body["version"] != version {
		t.Fatalf("version = %q, want %q", body["version"], version)
	}
}

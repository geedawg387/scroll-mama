package api

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/go-chi/chi/v5"
	"github.com/scroll-mama/scroll-mama/backend/internal/config"
	"github.com/scroll-mama/scroll-mama/backend/internal/models"
	"github.com/scroll-mama/scroll-mama/backend/internal/provider"
)

func testServer(t *testing.T) *Server {
	t.Helper()
	cfgPath := filepath.Join("..", "..", "..", "config", "example.yaml")
	cfg, root, err := config.Load(cfgPath)
	if err != nil {
		t.Fatal(err)
	}
	return &Server{
		Provider: &provider.FileProvider{Config: cfg, Root: root},
		Version:  "test",
	}
}

func TestListQueries(t *testing.T) {
	srv := testServer(t)
	req := httptest.NewRequest(http.MethodGet, "/api/queries", nil)
	rec := httptest.NewRecorder()
	srv.ListQueries(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d", rec.Code)
	}
	var body models.QueriesResponse
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatal(err)
	}
	if len(body.Queries) < 2 {
		t.Fatalf("queries = %d", len(body.Queries))
	}
}

func TestExecuteEndpoint(t *testing.T) {
	srv := testServer(t)
	body, _ := json.Marshal(models.ExecuteRequest{QueryID: "orders_all", RowLimit: 0})
	req := httptest.NewRequest(http.MethodPost, "/api/execute", bytes.NewReader(body))
	rec := httptest.NewRecorder()
	srv.Execute(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d body %s", rec.Code, rec.Body.String())
	}
	var resp models.ExecuteResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatal(err)
	}
	if len(resp.Tables) != 5 {
		t.Fatalf("tables = %d", len(resp.Tables))
	}
}

func TestHealthRouter(t *testing.T) {
	srv := testServer(t)
	r := chi.NewRouter()
	r.Get("/api/health", srv.Health)

	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	rec := httptest.NewRecorder()
	r.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatal(rec.Code)
	}
}

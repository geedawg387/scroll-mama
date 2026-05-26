package provider

import (
	"testing"

	"github.com/scroll-mama/scroll-mama/backend/internal/models"
)

func TestNewProviders(t *testing.T) {
	cfg := &models.Config{
		Version:  1,
		Provider: "file",
		Queries:  []models.Query{{ID: "q1", Name: "Q1", SQL: "SELECT 1"}},
		Tables: []models.TableSlot{
			{Slot: 0, Label: "A", File: "a.csv"},
			{Slot: 1, Label: "B", File: "b.csv"},
			{Slot: 2, Label: "C", File: "c.csv"},
			{Slot: 3, Label: "D", File: "d.csv"},
			{Slot: 4, Label: "E", File: "e.csv"},
		},
		Defaults: models.Defaults{RowLimit: 1000, MatchMode: "exact"},
	}

	for _, providerName := range []string{"file", "oracle", "mysql"} {
		cfg.Provider = providerName
		p, err := New(cfg, "/tmp")
		if err != nil {
			t.Fatalf("provider %q: %v", providerName, err)
		}
		if len(p.ListQueries()) != 1 {
			t.Fatalf("provider %q list queries", providerName)
		}
	}
}

func TestOracleExecuteNotImplemented(t *testing.T) {
	cfg := &models.Config{
		Version:  1,
		Provider: "oracle",
		Queries:  []models.Query{{ID: "q1", Name: "Q1", SQL: "SELECT 1"}},
	}
	p := &OracleProvider{Config: cfg}
	_, err := p.Execute(t.Context(), models.ExecuteRequest{QueryID: "q1"})
	if err == nil {
		t.Fatal("expected error")
	}
}

func TestMySQLExecuteNotImplemented(t *testing.T) {
	cfg := &models.Config{
		Version:  1,
		Provider: "mysql",
		Queries:  []models.Query{{ID: "q1", Name: "Q1", SQL: "SELECT 1"}},
	}
	p := &MySQLProvider{Config: cfg}
	_, err := p.Execute(t.Context(), models.ExecuteRequest{QueryID: "q1"})
	if err == nil {
		t.Fatal("expected error")
	}
}

package provider

import (
	"context"
	"path/filepath"
	"testing"

	"github.com/scroll-mama/scroll-mama/backend/internal/config"
	"github.com/scroll-mama/scroll-mama/backend/internal/models"
)

func testConfig(t *testing.T) (*models.Config, string) {
	t.Helper()
	cfgPath := filepath.Join("..", "..", "..", "config", "example.yaml")
	cfg, root, err := config.Load(cfgPath)
	if err != nil {
		t.Fatal(err)
	}
	return cfg, root
}

func TestExecute_orders_active(t *testing.T) {
	cfg, root := testConfig(t)
	p := &FileProvider{Config: cfg, Root: root}

	resp, err := p.Execute(context.Background(), models.ExecuteRequest{
		QueryID:  "orders_active",
		RowLimit: 0,
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(resp.Tables) != 5 {
		t.Fatalf("tables = %d, want 5", len(resp.Tables))
	}
	main := resp.Tables[0]
	if main.Label != "Prod (main)" {
		t.Fatalf("label = %q", main.Label)
	}
	for _, row := range main.Rows {
		statusIdx := -1
		for i, c := range main.Columns {
			if c == "status" {
				statusIdx = i
				break
			}
		}
		if statusIdx >= 0 && row[statusIdx] != "ACTIVE" {
			t.Fatalf("non-ACTIVE row in orders_active: %v", row)
		}
	}
}

func TestExecute_rowLimit(t *testing.T) {
	cfg, root := testConfig(t)
	p := &FileProvider{Config: cfg, Root: root}

	resp, err := p.Execute(context.Background(), models.ExecuteRequest{
		QueryID:  "orders_all",
		RowLimit: 2,
	})
	if err != nil {
		t.Fatal(err)
	}
	if !resp.Tables[0].Truncated && len(resp.Tables[0].Rows) > 2 {
		t.Fatal("expected truncation when limit=2 and more rows exist")
	}
	if len(resp.Tables[0].Rows) != 2 {
		t.Fatalf("rows = %d, want 2", len(resp.Tables[0].Rows))
	}
}

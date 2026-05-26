package config

import (
	"fmt"
	"os"
	"path/filepath"
	"sort"

	"github.com/scroll-mama/scroll-mama/backend/internal/models"
	"gopkg.in/yaml.v3"
)

func Load(path string) (*models.Config, string, error) {
	abs, err := filepath.Abs(path)
	if err != nil {
		return nil, "", err
	}
	data, err := os.ReadFile(abs)
	if err != nil {
		return nil, "", fmt.Errorf("read config: %w", err)
	}
	var cfg models.Config
	if err := yaml.Unmarshal(data, &cfg); err != nil {
		return nil, "", fmt.Errorf("parse config: %w", err)
	}
	if err := validate(&cfg); err != nil {
		return nil, "", err
	}
	root := filepath.Dir(filepath.Dir(abs))
	return &cfg, root, nil
}

func validate(cfg *models.Config) error {
	if cfg.Version != 1 {
		return fmt.Errorf("unsupported config version %d", cfg.Version)
	}
	if cfg.Provider != "file" && cfg.Provider != "oracle" && cfg.Provider != "mysql" {
		return fmt.Errorf("unsupported provider %q", cfg.Provider)
	}
	if len(cfg.Queries) == 0 {
		return fmt.Errorf("at least one query required")
	}
	if len(cfg.Tables) != 5 {
		return fmt.Errorf("expected 5 table slots, got %d", len(cfg.Tables))
	}
	seen := make(map[int]bool)
	for _, t := range cfg.Tables {
		if t.Slot < 0 || t.Slot > 4 {
			return fmt.Errorf("invalid slot %d", t.Slot)
		}
		if seen[t.Slot] {
			return fmt.Errorf("duplicate slot %d", t.Slot)
		}
		seen[t.Slot] = true
		if cfg.Provider == "file" && t.File == "" {
			return fmt.Errorf("slot %d missing file path", t.Slot)
		}
		if (cfg.Provider == "oracle" || cfg.Provider == "mysql") && (t.Schema == "" || t.Table == "") {
			return fmt.Errorf("slot %d missing schema/table for %s provider", t.Slot, cfg.Provider)
		}
	}
	return nil
}

func FindQuery(cfg *models.Config, id string) (*models.Query, error) {
	for i := range cfg.Queries {
		if cfg.Queries[i].ID == id {
			return &cfg.Queries[i], nil
		}
	}
	return nil, fmt.Errorf("unknown query %q", id)
}

func SortedTables(cfg *models.Config) []models.TableSlot {
	tables := make([]models.TableSlot, len(cfg.Tables))
	copy(tables, cfg.Tables)
	sort.Slice(tables, func(i, j int) bool {
		return tables[i].Slot < tables[j].Slot
	})
	return tables
}

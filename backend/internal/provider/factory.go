package provider

import (
	"fmt"

	"github.com/scroll-mama/scroll-mama/backend/internal/models"
)

// New returns the configured data provider.
func New(cfg *models.Config, root string) (DataProvider, error) {
	switch cfg.Provider {
	case "file":
		return &FileProvider{Config: cfg, Root: root}, nil
	case "oracle":
		return &OracleProvider{Config: cfg}, nil
	case "mysql":
		return &MySQLProvider{Config: cfg}, nil
	default:
		return nil, fmt.Errorf("unsupported provider %q", cfg.Provider)
	}
}

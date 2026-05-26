package provider

import (
	"context"
	"fmt"

	"github.com/scroll-mama/scroll-mama/backend/internal/config"
	"github.com/scroll-mama/scroll-mama/backend/internal/models"
)

// MySQLProvider connects to MySQL with runtime credentials (MVP 4).
type MySQLProvider struct {
	Config *models.Config
}

func (p *MySQLProvider) ListQueries() []models.QueryMeta {
	out := make([]models.QueryMeta, len(p.Config.Queries))
	for i, q := range p.Config.Queries {
		out[i] = models.QueryMeta{ID: q.ID, Name: q.Name, SQL: q.SQL}
	}
	return out
}

func (p *MySQLProvider) Execute(ctx context.Context, req models.ExecuteRequest) (*models.ExecuteResponse, error) {
	_ = ctx
	if req.QueryID != "" {
		if _, err := config.FindQuery(p.Config, req.QueryID); err != nil {
			return nil, err
		}
	}
	return nil, fmt.Errorf("mysql provider not implemented yet — use provider=file for development")
}

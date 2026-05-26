package provider

import (
	"context"

	"github.com/scroll-mama/scroll-mama/backend/internal/models"
)

// DataProvider executes queries and lists saved query definitions.
type DataProvider interface {
	ListQueries() []models.QueryMeta
	Execute(ctx context.Context, req models.ExecuteRequest) (*models.ExecuteResponse, error)
}

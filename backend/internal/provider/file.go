package provider

import (
	"context"
	"encoding/csv"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"

	"github.com/scroll-mama/scroll-mama/backend/internal/config"
	"github.com/scroll-mama/scroll-mama/backend/internal/models"
)

type FileProvider struct {
	Config *models.Config
	Root   string
}

func (p *FileProvider) ListQueries() []models.QueryMeta {
	out := make([]models.QueryMeta, len(p.Config.Queries))
	for i, q := range p.Config.Queries {
		out[i] = models.QueryMeta{ID: q.ID, Name: q.Name, SQL: q.SQL}
	}
	return out
}

func (p *FileProvider) Execute(ctx context.Context, req models.ExecuteRequest) (*models.ExecuteResponse, error) {
	_ = ctx
	queryID := req.QueryID
	if queryID == "" {
		queryID = p.Config.Queries[0].ID
	}
	if _, err := config.FindQuery(p.Config, queryID); err != nil {
		return nil, err
	}

	rowLimit := req.RowLimit
	if rowLimit < 0 {
		rowLimit = p.Config.Defaults.RowLimit
	}

	tables := make([]models.TableResult, 0, 5)
	for _, slot := range config.SortedTables(p.Config) {
		path := filepath.Join(p.Root, filepath.FromSlash(slot.File))
		columns, rows, err := loadCSV(path)
		if err != nil {
			return nil, fmt.Errorf("slot %d: %w", slot.Slot, err)
		}
		rows = applyQueryFilter(queryID, columns, rows)
		result := applyRowLimit(slot.Slot, slot.Label, columns, rows, rowLimit)
		tables = append(tables, result)
	}
	return &models.ExecuteResponse{Tables: tables}, nil
}

func loadCSV(path string) ([]string, [][]any, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, nil, err
	}
	defer f.Close()

	r := csv.NewReader(f)
	records, err := r.ReadAll()
	if err != nil {
		return nil, nil, err
	}
	if len(records) == 0 {
		return []string{}, [][]any{}, nil
	}

	columns := records[0]
	rows := make([][]any, 0, len(records)-1)
	for _, rec := range records[1:] {
		if len(rec) < len(columns) {
			padded := make([]string, len(columns))
			copy(padded, rec)
			rec = padded
		}
		row := make([]any, len(columns))
		for i, col := range columns {
			row[i] = parseCell(col, rec[i])
		}
		rows = append(rows, row)
	}
	return columns, rows, nil
}

func parseCell(columnName, raw string) any {
	switch columnName {
	case "id":
		if n, err := strconv.ParseInt(raw, 10, 64); err == nil {
			return n
		}
	case "amount":
		if n, err := strconv.ParseFloat(raw, 64); err == nil {
			return n
		}
	}
	return raw
}

func applyQueryFilter(queryID string, columns []string, rows [][]any) [][]any {
	switch queryID {
	case "orders_active":
		return filterStatus(columns, rows, "ACTIVE")
	case "orders_all":
		return sortByID(columns, rows)
	default:
		return rows
	}
}

func filterStatus(columns []string, rows [][]any, status string) [][]any {
	idx := columnIndex(columns, "status")
	if idx < 0 {
		return rows
	}
	filtered := make([][]any, 0)
	for _, row := range rows {
		if fmt.Sprint(row[idx]) == status {
			filtered = append(filtered, row)
		}
	}
	return sortByID(columns, filtered)
}

func sortByID(columns []string, rows [][]any) [][]any {
	idx := columnIndex(columns, "id")
	if idx < 0 {
		return rows
	}
	sorted := make([][]any, len(rows))
	copy(sorted, rows)
	sort.Slice(sorted, func(i, j int) bool {
		return toInt64(sorted[i][idx]) < toInt64(sorted[j][idx])
	})
	return sorted
}

func columnIndex(columns []string, name string) int {
	for i, c := range columns {
		if strings.EqualFold(c, name) {
			return i
		}
	}
	return -1
}

func toInt64(v any) int64 {
	switch n := v.(type) {
	case int64:
		return n
	case int:
		return int64(n)
	case float64:
		return int64(n)
	default:
		i, _ := strconv.ParseInt(fmt.Sprint(v), 10, 64)
		return i
	}
}

func applyRowLimit(slot int, label string, columns []string, rows [][]any, limit int) models.TableResult {
	total := len(rows)
	truncated := false
	outRows := rows
	if limit > 0 && total > limit {
		outRows = rows[:limit]
		truncated = true
	}
	return models.TableResult{
		Slot:          slot,
		Label:         label,
		Columns:       columns,
		Rows:          outRows,
		TotalRowCount: total,
		Truncated:     truncated,
	}
}

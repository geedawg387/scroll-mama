package models

type Config struct {
	Version  int           `yaml:"version"`
	Provider string        `yaml:"provider"`
	Queries  []Query       `yaml:"queries"`
	Tables   []TableSlot   `yaml:"tables"`
	Defaults Defaults      `yaml:"defaults"`
}

type Query struct {
	ID   string `yaml:"id"`
	Name string `yaml:"name"`
	SQL  string `yaml:"sql"`
}

type TableSlot struct {
	Slot   int    `yaml:"slot"`
	Label  string `yaml:"label"`
	File   string `yaml:"file"`
	Schema string `yaml:"schema"`
	Table  string `yaml:"table"`
}

type Defaults struct {
	RowLimit  int    `yaml:"rowLimit"`
	MatchMode string `yaml:"matchMode"`
}

type QueryMeta struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	SQL  string `json:"sql"`
}

type ExecuteRequest struct {
	QueryID  string `json:"queryId"`
	SQL      string `json:"sql,omitempty"`
	RowLimit int    `json:"rowLimit"`
}

type TableResult struct {
	Slot          int           `json:"slot"`
	Label         string        `json:"label"`
	Columns       []string      `json:"columns"`
	Rows          [][]any       `json:"rows"`
	TotalRowCount int           `json:"totalRowCount"`
	Truncated     bool          `json:"truncated"`
}

type ExecuteResponse struct {
	Tables []TableResult `json:"tables"`
}

type QueriesResponse struct {
	Queries []QueryMeta `json:"queries"`
}

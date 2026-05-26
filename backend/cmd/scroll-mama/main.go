package main

import (
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/scroll-mama/scroll-mama/backend/internal/api"
	"github.com/scroll-mama/scroll-mama/backend/internal/config"
	"github.com/scroll-mama/scroll-mama/backend/internal/provider"
)

const version = "0.3.0-mvp4-prep"

func main() {
	if len(os.Args) < 2 {
		printUsage()
		os.Exit(1)
	}

	switch os.Args[1] {
	case "serve":
		runServe()
	case "version":
		fmt.Println("scroll-mama " + version)
	default:
		printUsage()
		os.Exit(1)
	}
}

func printUsage() {
	fmt.Fprintf(os.Stderr, "Usage: scroll-mama <command>\n")
	fmt.Fprintf(os.Stderr, "Commands:\n")
	fmt.Fprintf(os.Stderr, "  serve    Start HTTP API\n")
	fmt.Fprintf(os.Stderr, "  version  Print version\n")
}

func runServe() {
	fs := flag.NewFlagSet("serve", flag.ExitOnError)
	addr := fs.String("addr", ":8080", "listen address")
	configPath := fs.String("config", "../config/example.yaml", "path to config YAML")
	_ = fs.Parse(os.Args[2:])

	cfg, root, err := config.Load(*configPath)
	if err != nil {
		log.Fatalf("config: %v", err)
	}

	prov, err := provider.New(cfg, root)
	if err != nil {
		log.Fatalf("provider: %v", err)
	}
	srv := &api.Server{Provider: prov, Version: version}

	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	r.Get("/api/health", srv.Health)
	r.Get("/api/queries", srv.ListQueries)
	r.Post("/api/execute", srv.Execute)

	r.Get("/", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		fmt.Fprintf(w, `{"service":"scroll-mama","version":%q,"health":"/api/health","queries":"/api/queries","execute":"/api/execute"}`, version)
	})

	log.Printf("scroll-mama %s listening on %s (config=%s, provider=%s, root=%s)", version, *addr, *configPath, cfg.Provider, root)
	if err := http.ListenAndServe(*addr, r); err != nil {
		log.Fatal(err)
	}
}

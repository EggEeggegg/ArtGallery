package main

import (
	"io"
	"log"
	"net/http"

	"github.com/go-playground/validator/v10"
	"github.com/labstack/echo/v4"
	echoMiddleware "github.com/labstack/echo/v4/middleware"
	"github.com/sakkr/artgallery/internal/config"
	"github.com/sakkr/artgallery/internal/database"
	"github.com/sakkr/artgallery/internal/handlers"
	appMiddleware "github.com/sakkr/artgallery/internal/middleware"
	"github.com/sakkr/artgallery/internal/repository"
	"github.com/sakkr/artgallery/internal/services"
	"github.com/sakkr/artgallery/internal/storage"
)

// CustomValidator wraps go-playground/validator
type CustomValidator struct {
	v *validator.Validate
}

func (cv *CustomValidator) Validate(i interface{}) error {
	return cv.v.Struct(i)
}

func main() {
	// Load config
	cfg := config.Load()

	// Connect database
	db := database.Connect(cfg.DatabaseURL)
	database.AutoMigrate(db)

	// Initialize repositories
	adminRepo := repository.NewAdminRepository(db)
	categoryRepo := repository.NewCategoryRepository(db)
	artworkRepo := repository.NewArtworkRepository(db)

	// Initialize services
	authService := services.NewAuthService(adminRepo, cfg.JWTSecret)

	// Seed first admin user
	if err := authService.SeedAdmin(cfg.AdminUsername, cfg.AdminPassword); err != nil {
		log.Printf("Warning: could not seed admin user: %v", err)
	}

	// Initialize storage provider based on STORAGE_DRIVER env var
	// STORAGE_DRIVER=local  → save files to ./static/ (default, good for dev)
	// STORAGE_DRIVER=r2     → use Cloudflare R2 (production)
	const localUploadPath = "/_upload"
	var storageProvider storage.Provider

	switch cfg.StorageDriver {
	case "r2":
		r2, err := storage.NewR2Storage(
			cfg.R2AccountID,
			cfg.R2AccessKeyID,
			cfg.R2SecretKey,
			cfg.R2BucketName,
			cfg.R2PublicURL,
		)
		if err != nil {
			log.Fatalf("R2 storage init failed: %v", err)
		}
		storageProvider = r2
		log.Println("Storage: Cloudflare R2")

	default: // "local"
		ls, err := storage.NewLocalStorage(cfg.LocalStorageDir, cfg.LocalBaseURL, localUploadPath)
		if err != nil {
			log.Fatalf("Local storage init failed: %v", err)
		}
		storageProvider = ls
		log.Printf("Storage: local disk (%s)", cfg.LocalStorageDir)
	}

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(authService)
	categoryHandler := handlers.NewCategoryHandler(categoryRepo)
	artworkHandler := handlers.NewArtworkHandler(artworkRepo, storageProvider)

	// Setup Echo
	e := echo.New()
	e.Validator = &CustomValidator{v: validator.New()}
	e.HideBanner = true

	// Global middleware
	e.Use(echoMiddleware.Logger())
	e.Use(echoMiddleware.Recover())
	e.Use(echoMiddleware.CORSWithConfig(echoMiddleware.CORSConfig{
		AllowOrigins: []string{"http://localhost:3000"},
		AllowMethods: []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete},
		AllowHeaders: []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAccept, echo.HeaderAuthorization},
	}))

	// Local-only routes: file upload receiver + static file serving
	if ls, ok := storageProvider.(*storage.LocalStorage); ok {
		// Receive raw PUT from frontend and save to disk
		e.PUT(localUploadPath+"/*", func(c echo.Context) error {
			key := c.Param("*")
			data, err := io.ReadAll(c.Request().Body)
			if err != nil {
				return echo.NewHTTPError(http.StatusBadRequest, "failed to read body")
			}
			if err := ls.Save(key, data); err != nil {
				return echo.NewHTTPError(http.StatusInternalServerError, "failed to save file")
			}
			return c.NoContent(http.StatusNoContent)
		})
		// Serve uploaded files as static assets
		e.Static("/static", cfg.LocalStorageDir)
	}

	// Health check
	e.GET("/health", func(c echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{"status": "ok", "storage": cfg.StorageDriver})
	})

	// API v1
	v1 := e.Group("/api/v1")

	// Auth routes
	v1.POST("/auth/login", authHandler.Login)

	// Public routes
	v1.GET("/categories", categoryHandler.List)
	v1.GET("/artworks", artworkHandler.ListPublic)
	v1.GET("/artworks/:id", artworkHandler.GetPublic)

	// Admin routes (JWT protected)
	admin := v1.Group("/admin")
	admin.Use(appMiddleware.JWTMiddleware(cfg.JWTSecret))

	admin.POST("/categories", categoryHandler.Create)
	admin.PUT("/categories/:id", categoryHandler.Update)
	admin.DELETE("/categories/:id", categoryHandler.Delete)

	admin.GET("/artworks", artworkHandler.ListAdmin)
	admin.POST("/artworks", artworkHandler.Create)
	admin.PUT("/artworks/:id", artworkHandler.Update)
	admin.DELETE("/artworks/:id", artworkHandler.Delete)
	admin.PATCH("/artworks/:id/publish", artworkHandler.TogglePublish)
	admin.PATCH("/artworks/reorder", artworkHandler.Reorder)

	admin.POST("/upload/presign", artworkHandler.Presign)

	log.Printf("Server starting on port %s", cfg.Port)
	if err := e.Start(":" + cfg.Port); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Server error: %v", err)
	}
}

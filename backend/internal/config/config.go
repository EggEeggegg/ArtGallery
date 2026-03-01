package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	Port          string
	DatabaseURL   string
	JWTSecret     string
	AdminUsername string
	AdminPassword string

	// Storage: "local" (default, dev) or "r2" (production)
	StorageDriver   string
	LocalStorageDir string // used when StorageDriver=local, default: "./static"
	LocalBaseURL    string // used when StorageDriver=local, default: "http://localhost:8080"

	// Cloudflare R2 — only required when StorageDriver=r2
	R2AccountID   string
	R2AccessKeyID string
	R2SecretKey   string
	R2BucketName  string
	R2PublicURL   string
}

func Load() *Config {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, reading from environment")
	}

	return &Config{
		Port:          getEnv("PORT", "8080"),
		DatabaseURL:   getEnv("DATABASE_URL", "postgres://gallery:gallerypassword@localhost:5432/artgallery?sslmode=disable"),
		JWTSecret:     getEnv("JWT_SECRET", "changeme_super_secret_key_at_least_32_chars"),
		AdminUsername: getEnv("ADMIN_USERNAME", "admin"),
		AdminPassword: getEnv("ADMIN_PASSWORD", "admin123"),

		StorageDriver:   getEnv("STORAGE_DRIVER", "local"),
		LocalStorageDir: getEnv("LOCAL_STORAGE_DIR", "./static"),
		LocalBaseURL:    getEnv("LOCAL_BASE_URL", "http://localhost:8080"),

		R2AccountID:   getEnv("R2_ACCOUNT_ID", ""),
		R2AccessKeyID: getEnv("R2_ACCESS_KEY_ID", ""),
		R2SecretKey:   getEnv("R2_SECRET_ACCESS_KEY", ""),
		R2BucketName:  getEnv("R2_BUCKET_NAME", ""),
		R2PublicURL:   getEnv("R2_PUBLIC_URL", ""),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

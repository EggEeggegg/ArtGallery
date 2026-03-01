package storage

import (
	"fmt"
	"os"
	"path/filepath"
)

// LocalStorage saves files to a local directory and serves them through the backend.
// Used in development when R2 credentials are not available.
// Switch to R2Storage by setting STORAGE_DRIVER=r2 in .env.
type LocalStorage struct {
	baseDir    string // e.g. "./static"
	baseURL    string // e.g. "http://localhost:8080"
	uploadPath string // e.g. "/_upload"
}

func NewLocalStorage(baseDir, baseURL, uploadPath string) (*LocalStorage, error) {
	if err := os.MkdirAll(baseDir, 0755); err != nil {
		return nil, fmt.Errorf("local storage: cannot create dir %s: %w", baseDir, err)
	}
	return &LocalStorage{
		baseDir:    baseDir,
		baseURL:    baseURL,
		uploadPath: uploadPath,
	}, nil
}

// Presign returns a PUT URL pointing to our own backend's upload handler.
// The frontend uses the same upload flow as R2 — just PUT the file to upload_url.
func (l *LocalStorage) Presign(key, contentType string) (*PresignResult, error) {
	return &PresignResult{
		UploadURL: fmt.Sprintf("%s%s/%s", l.baseURL, l.uploadPath, key),
		ImageKey:  key,
		ExpiresIn: 300,
	}, nil
}

// Delete removes the file from disk. Ignores "not found" errors.
func (l *LocalStorage) Delete(key string) error {
	err := os.Remove(filepath.Join(l.baseDir, key))
	if os.IsNotExist(err) {
		return nil
	}
	return err
}

// GetPublicURL returns the URL the browser uses to load the image.
func (l *LocalStorage) GetPublicURL(key string) string {
	return fmt.Sprintf("%s/static/%s", l.baseURL, key)
}

// Save writes raw file bytes to disk at baseDir/key (creates subdirectories as needed).
// Called by the local upload handler in main.go.
func (l *LocalStorage) Save(key string, data []byte) error {
	dest := filepath.Join(l.baseDir, filepath.FromSlash(key))
	if err := os.MkdirAll(filepath.Dir(dest), 0755); err != nil {
		return err
	}
	return os.WriteFile(dest, data, 0644)
}

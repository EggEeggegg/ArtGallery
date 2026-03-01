package storage

// PresignResult is returned by Presign and consumed by the frontend upload flow.
type PresignResult struct {
	UploadURL string `json:"upload_url"`
	ImageKey  string `json:"image_key"`
	ExpiresIn int    `json:"expires_in"`
}

// Provider is the storage abstraction — swap LocalStorage (dev) for R2Storage (production)
// by changing STORAGE_DRIVER in the .env file.
type Provider interface {
	// Presign returns a URL the frontend can PUT a file to directly.
	Presign(key, contentType string) (*PresignResult, error)
	// Delete removes the object at key.
	Delete(key string) error
	// GetPublicURL returns the public-facing URL for a stored key.
	GetPublicURL(key string) string
}

package storage

import (
	"context"
	"fmt"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
)

// R2Storage implements Provider using Cloudflare R2 (S3-compatible).
// Used in production. Switch to this by setting STORAGE_DRIVER=r2 in .env.
type R2Storage struct {
	client     *s3.Client
	presigner  *s3.PresignClient
	bucketName string
	publicURL  string
}

func NewR2Storage(accountID, accessKeyID, secretKey, bucketName, publicURL string) (*R2Storage, error) {
	r2Endpoint := fmt.Sprintf("https://%s.r2.cloudflarestorage.com", accountID)

	cfg, err := config.LoadDefaultConfig(context.Background(),
		config.WithCredentialsProvider(credentials.NewStaticCredentialsProvider(accessKeyID, secretKey, "")),
		config.WithRegion("auto"),
	)
	if err != nil {
		return nil, fmt.Errorf("failed to load R2 config: %w", err)
	}

	client := s3.NewFromConfig(cfg, func(o *s3.Options) {
		o.BaseEndpoint = aws.String(r2Endpoint)
	})

	return &R2Storage{
		client:     client,
		presigner:  s3.NewPresignClient(client),
		bucketName: bucketName,
		publicURL:  publicURL,
	}, nil
}

func (r *R2Storage) Presign(key, contentType string) (*PresignResult, error) {
	expiry := 5 * time.Minute

	req, err := r.presigner.PresignPutObject(context.Background(), &s3.PutObjectInput{
		Bucket:      aws.String(r.bucketName),
		Key:         aws.String(key),
		ContentType: aws.String(contentType),
	}, s3.WithPresignExpires(expiry))
	if err != nil {
		return nil, fmt.Errorf("failed to presign: %w", err)
	}

	return &PresignResult{
		UploadURL: req.URL,
		ImageKey:  key,
		ExpiresIn: int(expiry.Seconds()),
	}, nil
}

func (r *R2Storage) Delete(key string) error {
	_, err := r.client.DeleteObject(context.Background(), &s3.DeleteObjectInput{
		Bucket: aws.String(r.bucketName),
		Key:    aws.String(key),
	})
	return err
}

func (r *R2Storage) GetPublicURL(key string) string {
	return fmt.Sprintf("%s/%s", r.publicURL, key)
}

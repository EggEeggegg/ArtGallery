package repository

import (
	"github.com/google/uuid"
	"github.com/sakkr/artgallery/internal/models"
	"gorm.io/gorm"
)

type ArtworkRepository struct {
	db *gorm.DB
}

func NewArtworkRepository(db *gorm.DB) *ArtworkRepository {
	return &ArtworkRepository{db: db}
}

type ArtworkFilter struct {
	CategoryID  *uuid.UUID
	PublishedOnly bool
	Page        int
	Limit       int
}

func (r *ArtworkRepository) FindAll(filter ArtworkFilter) ([]models.Artwork, int64, error) {
	var artworks []models.Artwork
	var total int64

	query := r.db.Model(&models.Artwork{}).Preload("Category")

	if filter.CategoryID != nil {
		query = query.Where("category_id = ?", filter.CategoryID)
	}
	if filter.PublishedOnly {
		query = query.Where("is_published = ?", true)
	}

	query.Count(&total)

	if filter.Limit > 0 {
		offset := (filter.Page - 1) * filter.Limit
		query = query.Offset(offset).Limit(filter.Limit)
	}

	if err := query.Order("sort_order ASC, created_at DESC").Find(&artworks).Error; err != nil {
		return nil, 0, err
	}
	return artworks, total, nil
}

func (r *ArtworkRepository) FindByID(id uuid.UUID) (*models.Artwork, error) {
	var artwork models.Artwork
	if err := r.db.Preload("Category").First(&artwork, "id = ?", id).Error; err != nil {
		return nil, err
	}
	return &artwork, nil
}

func (r *ArtworkRepository) FindPublishedByID(id uuid.UUID) (*models.Artwork, error) {
	var artwork models.Artwork
	if err := r.db.Preload("Category").First(&artwork, "id = ? AND is_published = ?", id, true).Error; err != nil {
		return nil, err
	}
	return &artwork, nil
}

func (r *ArtworkRepository) Create(artwork *models.Artwork) error {
	return r.db.Create(artwork).Error
}

func (r *ArtworkRepository) Update(artwork *models.Artwork) error {
	return r.db.Save(artwork).Error
}

func (r *ArtworkRepository) Delete(id uuid.UUID) error {
	return r.db.Delete(&models.Artwork{}, "id = ?", id).Error
}

func (r *ArtworkRepository) UpdateSortOrders(updates []SortOrderUpdate) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		for _, u := range updates {
			if err := tx.Model(&models.Artwork{}).Where("id = ?", u.ID).Update("sort_order", u.SortOrder).Error; err != nil {
				return err
			}
		}
		return nil
	})
}

type SortOrderUpdate struct {
	ID        uuid.UUID `json:"id"`
	SortOrder int       `json:"sort_order"`
}

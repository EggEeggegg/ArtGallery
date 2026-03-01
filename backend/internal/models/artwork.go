package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Artwork struct {
	ID          uuid.UUID  `gorm:"type:uuid;primaryKey" json:"id"`
	Title       string     `gorm:"not null;size:255" json:"title"`
	Description string     `gorm:"type:text" json:"description"`
	CategoryID  *uuid.UUID `gorm:"type:uuid" json:"category_id"`
	ImageKey    string     `gorm:"size:500" json:"image_key"`
	ImageURL    string     `gorm:"size:1000" json:"image_url"`
	WidthPx     int        `json:"width_px"`
	HeightPx    int        `json:"height_px"`
	YearCreated int        `json:"year_created"`
	Medium      string     `gorm:"size:255" json:"medium"`
	Dimensions  string     `gorm:"size:255" json:"dimensions"`
	IsPublished bool       `gorm:"default:false" json:"is_published"`
	SortOrder   int        `gorm:"default:0" json:"sort_order"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`

	Category *Category `gorm:"foreignKey:CategoryID" json:"category,omitempty"`
}

func (a *Artwork) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}

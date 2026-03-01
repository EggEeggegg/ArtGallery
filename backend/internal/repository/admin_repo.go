package repository

import (
	"github.com/sakkr/artgallery/internal/models"
	"gorm.io/gorm"
)

type AdminRepository struct {
	db *gorm.DB
}

func NewAdminRepository(db *gorm.DB) *AdminRepository {
	return &AdminRepository{db: db}
}

func (r *AdminRepository) FindByUsername(username string) (*models.AdminUser, error) {
	var user models.AdminUser
	if err := r.db.Where("username = ?", username).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *AdminRepository) Create(user *models.AdminUser) error {
	return r.db.Create(user).Error
}

func (r *AdminRepository) ExistsAny() bool {
	var count int64
	r.db.Model(&models.AdminUser{}).Count(&count)
	return count > 0
}

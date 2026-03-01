package services

import (
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/sakkr/artgallery/internal/models"
	"github.com/sakkr/artgallery/internal/repository"
	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	adminRepo *repository.AdminRepository
	jwtSecret []byte
}

func NewAuthService(adminRepo *repository.AdminRepository, jwtSecret string) *AuthService {
	return &AuthService{
		adminRepo: adminRepo,
		jwtSecret: []byte(jwtSecret),
	}
}

type JWTClaims struct {
	UserID   string `json:"user_id"`
	Username string `json:"username"`
	jwt.RegisteredClaims
}

func (s *AuthService) Login(username, password string) (string, time.Time, error) {
	user, err := s.adminRepo.FindByUsername(username)
	if err != nil {
		return "", time.Time{}, errors.New("invalid credentials")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return "", time.Time{}, errors.New("invalid credentials")
	}

	expiresAt := time.Now().Add(7 * 24 * time.Hour)
	token, err := s.generateToken(user, expiresAt)
	if err != nil {
		return "", time.Time{}, err
	}

	return token, expiresAt, nil
}

func (s *AuthService) HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hash), nil
}

func (s *AuthService) SeedAdmin(username, password string) error {
	if s.adminRepo.ExistsAny() {
		return nil
	}
	hash, err := s.HashPassword(password)
	if err != nil {
		return err
	}
	user := &models.AdminUser{
		Username: username,
		Password: hash,
	}
	return s.adminRepo.Create(user)
}

func (s *AuthService) generateToken(user *models.AdminUser, expiresAt time.Time) (string, error) {
	claims := JWTClaims{
		UserID:   user.ID.String(),
		Username: user.Username,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expiresAt),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(s.jwtSecret)
}

package handlers

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/sakkr/artgallery/internal/models"
	"github.com/sakkr/artgallery/internal/repository"
	"github.com/sakkr/artgallery/internal/storage"
)

type ArtworkHandler struct {
	repo    *repository.ArtworkRepository
	storage storage.Provider
}

func NewArtworkHandler(repo *repository.ArtworkRepository, storage storage.Provider) *ArtworkHandler {
	return &ArtworkHandler{repo: repo, storage: storage}
}

// Public endpoints

func (h *ArtworkHandler) ListPublic(c echo.Context) error {
	page, _ := strconv.Atoi(c.QueryParam("page"))
	if page < 1 {
		page = 1
	}
	limit, _ := strconv.Atoi(c.QueryParam("limit"))
	if limit < 1 || limit > 100 {
		limit = 20
	}

	filter := repository.ArtworkFilter{
		PublishedOnly: true,
		Page:          page,
		Limit:         limit,
	}

	if catStr := c.QueryParam("category_id"); catStr != "" {
		catID, err := uuid.Parse(catStr)
		if err == nil {
			filter.CategoryID = &catID
		}
	}

	artworks, total, err := h.repo.FindAll(filter)
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to fetch artworks")
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"data":  artworks,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

func (h *ArtworkHandler) GetPublic(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid id")
	}
	artwork, err := h.repo.FindPublishedByID(id)
	if err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "artwork not found")
	}
	return c.JSON(http.StatusOK, artwork)
}

// Admin endpoints

func (h *ArtworkHandler) ListAdmin(c echo.Context) error {
	page, _ := strconv.Atoi(c.QueryParam("page"))
	if page < 1 {
		page = 1
	}
	limit, _ := strconv.Atoi(c.QueryParam("limit"))
	if limit < 1 || limit > 100 {
		limit = 20
	}

	artworks, total, err := h.repo.FindAll(repository.ArtworkFilter{
		Page:  page,
		Limit: limit,
	})
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to fetch artworks")
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"data":  artworks,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

type artworkRequest struct {
	Title       string  `json:"title" validate:"required,max=255"`
	Description string  `json:"description"`
	CategoryID  *string `json:"category_id"`
	ImageKey    string  `json:"image_key"`
	ImageURL    string  `json:"image_url"`
	WidthPx     int     `json:"width_px"`
	HeightPx    int     `json:"height_px"`
	YearCreated int     `json:"year_created"`
	Medium      string  `json:"medium"`
	Dimensions  string  `json:"dimensions"`
	IsPublished bool    `json:"is_published"`
	SortOrder   int     `json:"sort_order"`
}

func (h *ArtworkHandler) Create(c echo.Context) error {
	var req artworkRequest
	if err := c.Bind(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid request body")
	}
	if err := c.Validate(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, err.Error())
	}

	artwork := &models.Artwork{
		Title:       req.Title,
		Description: req.Description,
		ImageKey:    req.ImageKey,
		ImageURL:    req.ImageURL,
		WidthPx:     req.WidthPx,
		HeightPx:    req.HeightPx,
		YearCreated: req.YearCreated,
		Medium:      req.Medium,
		Dimensions:  req.Dimensions,
		IsPublished: req.IsPublished,
		SortOrder:   req.SortOrder,
	}

	if req.CategoryID != nil {
		catID, err := uuid.Parse(*req.CategoryID)
		if err == nil {
			artwork.CategoryID = &catID
		}
	}

	// If image_key is set but image_url is not, build the URL from R2 public URL
	if artwork.ImageKey != "" && artwork.ImageURL == "" && h.storage != nil {
		artwork.ImageURL = h.storage.GetPublicURL(artwork.ImageKey)
	}

	if err := h.repo.Create(artwork); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to create artwork")
	}
	return c.JSON(http.StatusCreated, artwork)
}

func (h *ArtworkHandler) Update(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid id")
	}

	artwork, err := h.repo.FindByID(id)
	if err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "artwork not found")
	}

	var req artworkRequest
	if err := c.Bind(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid request body")
	}

	artwork.Title = req.Title
	artwork.Description = req.Description
	artwork.WidthPx = req.WidthPx
	artwork.HeightPx = req.HeightPx
	artwork.YearCreated = req.YearCreated
	artwork.Medium = req.Medium
	artwork.Dimensions = req.Dimensions
	artwork.IsPublished = req.IsPublished
	artwork.SortOrder = req.SortOrder

	if req.CategoryID != nil {
		catID, err := uuid.Parse(*req.CategoryID)
		if err == nil {
			artwork.CategoryID = &catID
		}
	} else {
		artwork.CategoryID = nil
	}

	if req.ImageKey != "" {
		artwork.ImageKey = req.ImageKey
		artwork.ImageURL = h.storage.GetPublicURL(req.ImageKey)
	}

	if err := h.repo.Update(artwork); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to update artwork")
	}
	return c.JSON(http.StatusOK, artwork)
}

func (h *ArtworkHandler) Delete(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid id")
	}

	artwork, err := h.repo.FindByID(id)
	if err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "artwork not found")
	}

	// Delete image from R2 if exists
	if artwork.ImageKey != "" && h.storage != nil {
		_ = h.storage.Delete(artwork.ImageKey)
	}

	if err := h.repo.Delete(id); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to delete artwork")
	}
	return c.NoContent(http.StatusNoContent)
}

func (h *ArtworkHandler) TogglePublish(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid id")
	}

	artwork, err := h.repo.FindByID(id)
	if err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "artwork not found")
	}

	artwork.IsPublished = !artwork.IsPublished
	if err := h.repo.Update(artwork); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to update artwork")
	}
	return c.JSON(http.StatusOK, artwork)
}

func (h *ArtworkHandler) Reorder(c echo.Context) error {
	var updates []repository.SortOrderUpdate
	if err := c.Bind(&updates); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid request body")
	}
	if err := h.repo.UpdateSortOrders(updates); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to reorder artworks")
	}
	return c.NoContent(http.StatusNoContent)
}

// Upload presign endpoint

type presignRequest struct {
	Filename    string `json:"filename" validate:"required"`
	ContentType string `json:"content_type" validate:"required"`
	ArtworkID   string `json:"artwork_id"`
}

func (h *ArtworkHandler) Presign(c echo.Context) error {
	if h.storage == nil {
		return echo.NewHTTPError(http.StatusServiceUnavailable, "storage not configured")
	}

	var req presignRequest
	if err := c.Bind(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid request body")
	}
	if err := c.Validate(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, err.Error())
	}

	key := fmt.Sprintf("artworks/%s-%s", uuid.New().String(), req.Filename)

	result, err := h.storage.Presign(key, req.ContentType)
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to generate upload URL")
	}

	return c.JSON(http.StatusOK, result)
}

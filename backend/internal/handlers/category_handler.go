package handlers

import (
	"net/http"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/sakkr/artgallery/internal/models"
	"github.com/sakkr/artgallery/internal/repository"
)

type CategoryHandler struct {
	repo *repository.CategoryRepository
}

func NewCategoryHandler(repo *repository.CategoryRepository) *CategoryHandler {
	return &CategoryHandler{repo: repo}
}

func (h *CategoryHandler) List(c echo.Context) error {
	categories, err := h.repo.FindAll()
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to fetch categories")
	}
	return c.JSON(http.StatusOK, categories)
}

type categoryRequest struct {
	Name        string `json:"name" validate:"required,max=100"`
	Slug        string `json:"slug" validate:"required,max=100"`
	Description string `json:"description"`
	SortOrder   int    `json:"sort_order"`
}

func (h *CategoryHandler) Create(c echo.Context) error {
	var req categoryRequest
	if err := c.Bind(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid request body")
	}
	if err := c.Validate(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, err.Error())
	}

	category := &models.Category{
		Name:        req.Name,
		Slug:        req.Slug,
		Description: req.Description,
		SortOrder:   req.SortOrder,
	}
	if err := h.repo.Create(category); err != nil {
		return echo.NewHTTPError(http.StatusConflict, "category name or slug already exists")
	}
	return c.JSON(http.StatusCreated, category)
}

func (h *CategoryHandler) Update(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid id")
	}

	category, err := h.repo.FindByID(id)
	if err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "category not found")
	}

	var req categoryRequest
	if err := c.Bind(&req); err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid request body")
	}

	category.Name = req.Name
	category.Slug = req.Slug
	category.Description = req.Description
	category.SortOrder = req.SortOrder

	if err := h.repo.Update(category); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to update category")
	}
	return c.JSON(http.StatusOK, category)
}

func (h *CategoryHandler) Delete(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid id")
	}
	if err := h.repo.Delete(id); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to delete category")
	}
	return c.NoContent(http.StatusNoContent)
}

import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, Tag } from './Icons';

export function ProductModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  categories = [],
}) {
  const isEditing = Boolean(initialData && (initialData._id || initialData.id));

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Electronics',
    description: '',
    image: '',
    rating: 4.5,
    stock: 10,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        price: initialData.price !== undefined ? initialData.price : '',
        category: initialData.category || 'Electronics',
        description: initialData.description || '',
        image: initialData.image || '',
        rating: initialData.rating || 4.5,
        stock: initialData.stock !== undefined ? initialData.stock : 10,
      });
    } else {
      setFormData({
        name: '',
        price: '',
        category: 'Electronics',
        description: '',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        rating: 4.5,
        stock: 15,
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (formData.price === '' || isNaN(formData.price) || Number(formData.price) < 0) {
      newErrors.price = 'Valid price is required (>= 0)';
    }
    if (formData.stock === '' || isNaN(formData.stock) || Number(formData.stock) < 0) {
      newErrors.stock = 'Valid stock quantity is required';
    }
    if (formData.rating === '' || isNaN(formData.rating) || Number(formData.rating) < 0 || Number(formData.rating) > 5) {
      newErrors.rating = 'Rating must be between 0 and 5';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        rating: Number(formData.rating),
      });
      onClose();
    } catch (err) {
      setErrors({ form: err.message || 'Something went wrong' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableCategories = categories.filter((c) => c !== 'All');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <h2 className="modal-title">
              {isEditing ? 'Update Product' : 'Add New Product'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Modify product specifications and save to MongoDB'
                : 'Fill in details to add a new item to your catalog'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="modal-close-btn"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="modal-form">
          {errors.form && (
            <div className="error-banner">{errors.form}</div>
          )}

          <div className="form-grid">
            {/* Left Column: Form inputs */}
            <div className="form-column">
              {/* Product Name */}
              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  Product Title *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="e.g. Ultra Wireless Earbuds"
                  value={formData.name}
                  onChange={handleChange}
                  className={`form-input ${errors.name ? 'input-error' : ''}`}
                  autoFocus
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              {/* Price & Category in one row */}
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="price">
                    Price ($) *
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="99.99"
                    value={formData.price}
                    onChange={handleChange}
                    className={`form-input ${errors.price ? 'input-error' : ''}`}
                  />
                  {errors.price && <span className="field-error">{errors.price}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="category">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="form-input form-select"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="Accessories">Accessories</option>
                    <option value="Books & Art">Books & Art</option>
                    <option value="Health & Beauty">Health & Beauty</option>
                  </select>
                </div>
              </div>

              {/* Stock & Rating in one row */}
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="stock">
                    Stock Quantity
                  </label>
                  <input
                    id="stock"
                    name="stock"
                    type="number"
                    min="0"
                    placeholder="15"
                    value={formData.stock}
                    onChange={handleChange}
                    className={`form-input ${errors.stock ? 'input-error' : ''}`}
                  />
                  {errors.stock && <span className="field-error">{errors.stock}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rating">
                    Rating (0 - 5)
                  </label>
                  <input
                    id="rating"
                    name="rating"
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    placeholder="4.8"
                    value={formData.rating}
                    onChange={handleChange}
                    className={`form-input ${errors.rating ? 'input-error' : ''}`}
                  />
                  {errors.rating && <span className="field-error">{errors.rating}</span>}
                </div>
              </div>

              {/* Image URL */}
              <div className="form-group">
                <label className="form-label" htmlFor="image">
                  Image URL
                </label>
                <input
                  id="image"
                  name="image"
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label" htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="3"
                  placeholder="Provide product highlights and details..."
                  value={formData.description}
                  onChange={handleChange}
                  className="form-input form-textarea"
                ></textarea>
              </div>
            </div>

            {/* Right Column: Live Preview Card */}
            <div className="form-preview-column">
              <label className="form-label">Live Card Preview</label>
              <div className="preview-card-wrapper">
                <div className="preview-image-box">
                  <img
                    src={formData.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'}
                    alt="Preview"
                    className="preview-image"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="preview-category-tag">
                    <Tag size={10} />
                    <span>{formData.category || 'General'}</span>
                  </div>
                </div>
                <div className="preview-card-info">
                  <h4 className="preview-card-title">
                    {formData.name || 'Your Product Title'}
                  </h4>
                  <p className="preview-card-desc">
                    {formData.description || 'Product description preview will appear here.'}
                  </p>
                  <div className="preview-card-bottom">
                    <span className="preview-price">
                      ${formData.price ? Number(formData.price).toFixed(2) : '0.00'}
                    </span>
                    <span className="preview-stock-badge">
                      {formData.stock || 0} in stock
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary submit-btn"
            >
              <Check size={18} />
              <span>{isSubmitting ? 'Saving...' : isEditing ? 'Update Product' : 'Add to Catalog'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

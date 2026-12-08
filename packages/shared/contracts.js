export const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  ADMIN: 'admin'
});

export const ORDER_STATUSES = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  SHIPPED: 'shipped',
  CANCELLED: 'cancelled'
});

export const API_ERRORS = Object.freeze({
  BAD_REQUEST: 'Invalid request',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'Administrator permission required',
  NOT_FOUND: 'Resource not found',
  CONFLICT: 'Business conflict',
  INTERNAL: 'Internal server error'
});

/**
 * @typedef {Object} PublicUser
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {'customer'|'admin'} role
 */

/**
 * @typedef {Object} Product
 * @property {number} id
 * @property {string} name
 * @property {string} description
 * @property {number} price_cents
 * @property {number} stock
 * @property {string} category
 * @property {string} image_url
 * @property {string} created_at
 */

/**
 * @typedef {Object} OrderItemInput
 * @property {number} product_id
 * @property {number} quantity
 */

/**
 * @typedef {Object} CommentInput
 * @property {1|2|3|4|5} rating
 * @property {string} content
 */

# Product Management API

A RESTful API for managing products with EMI options, pricing, and variants built with Node.js, Express, and MongoDB.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js v5.1.0
- **Database:** MongoDB with Mongoose v8.19.3
- **Validation:** Zod v4.1.12
- **Environment Variables:** dotenv v17.2.3
- **CORS:** cors v2.8.5
- **Development:** nodemon v3.1.11

## Setup and Run Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB instance
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name?appName=AppName
PORT=3000
```

**Note:** If your MongoDB password contains special characters (like `@`), make sure to URL-encode them (e.g., `@` becomes `%40`).

4. Start the development server:
```bash
npm run dev
```

5. Start the production server:
```bash
npm start
```

The server will run on `http://localhost:3000` by default.

## Database Schema

### Product Schema

```javascript
{
  id: String (UUID, auto-generated, unique, required),
  name: String (required),
  storage: [String] (required, array),
  description: String (required),
  isNewProduct: Boolean (required, default: true),
  variant: [
    {
      name: String (required),
      image: [String] (optional, array)
    }
  ] (optional),
  price: {
    originalPrice: Number (required),
    percentageDiscount: Number (required, 0-100),
    finalPrice: Number (auto-calculated)
  },
  EmiOptions: [
    {
      duration: Number (required, in months),
      interestRate: Number (required, percentage),
      emiAmount: Number (auto-calculated),
      additionalCashback: Number (required)
    }
  ] (optional),
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

### Auto-Calculated Fields

- **finalPrice**: Calculated as `originalPrice × (1 - percentageDiscount / 100)`
- **emiAmount**: Calculated using EMI formula based on finalPrice, duration, interestRate, and additionalCashback
- **id**: Auto-generated UUID

## API Endpoints

### Base URL
```
http://localhost:3000/api
```

### 1. Get All Products

**Endpoint:** `GET /api/products`

**Description:** Retrieve all products from the database.

**Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "iPhone 15",
      "storage": ["128GB", "256GB", "512GB"],
      "description": "Latest iPhone model with advanced features",
      "isNewProduct": true,
      "variant": [
        {
          "name": "Blue Titanium",
          "image": ["https://example.com/blue1.jpg"]
        }
      ],
      "price": {
        "originalPrice": 134000,
        "percentageDiscount": 5,
        "finalPrice": 127300
      },
      "EmiOptions": [
        {
          "duration": 12,
          "interestRate": 0,
          "emiAmount": 10608.33,
          "additionalCashback": 7500
        }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "data": null
}
```

### 2. Get Product by ID

**Endpoint:** `GET /api/product/:id`

**Description:** Retrieve a specific product by its UUID.

**Parameters:**
- `id` (path parameter): Product UUID

**Response:**
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "iPhone 15",
      "storage": ["128GB", "256GB"],
      "description": "Latest iPhone model",
      "isNewProduct": true,
      "variant": [],
      "price": {
        "originalPrice": 1000,
        "percentageDiscount": 10,
        "finalPrice": 900
      },
      "EmiOptions": [],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**Not Found Response:**
```json
{
  "success": false,
  "message": "Product not found",
  "data": null
}
```

### 3. Create Product

**Endpoint:** `POST /api/products`

**Description:** Create a new product with automatic price and EMI calculations.

**Request Body:**
```json
{
  "name": "iPhone 15",
  "storage": ["128GB", "256GB", "512GB"],
  "description": "Latest iPhone model with advanced features",
  "isNewProduct": true,
  "variant": [
    {
      "name": "Blue Titanium",
      "image": ["https://example.com/blue1.jpg", "https://example.com/blue2.jpg"]
    },
    {
      "name": "Natural Titanium",
      "image": ["https://example.com/natural1.jpg"]
    }
  ],
  "price": {
    "originalPrice": 134000,
    "percentageDiscount": 5
  },
  "EmiOptions": [
    {
      "duration": 3,
      "interestRate": 0,
      "additionalCashback": 7500
    },
    {
      "duration": 6,
      "interestRate": 0,
      "additionalCashback": 7500
    },
    {
      "duration": 12,
      "interestRate": 0,
      "additionalCashback": 7500
    },
    {
      "duration": 24,
      "interestRate": 0,
      "additionalCashback": 7500
    },
    {
      "duration": 36,
      "interestRate": 10.5,
      "additionalCashback": 7500
    },
    {
      "duration": 48,
      "interestRate": 10.5,
      "additionalCashback": 7500
    },
    {
      "duration": 60,
      "interestRate": 10.5,
      "additionalCashback": 7500
    }
  ]
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "iPhone 15",
    "storage": ["128GB", "256GB", "512GB"],
    "description": "Latest iPhone model with advanced features",
    "isNewProduct": true,
    "variant": [
      {
        "name": "Blue Titanium",
        "image": ["https://example.com/blue1.jpg", "https://example.com/blue2.jpg"]
      }
    ],
    "price": {
      "originalPrice": 134000,
      "percentageDiscount": 5,
      "finalPrice": 127300
    },
    "EmiOptions": [
      {
        "duration": 12,
        "interestRate": 0,
        "emiAmount": 10608.33,
        "additionalCashback": 7500
      }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Validation Error Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "code": "invalid_type",
      "expected": "string",
      "received": "number",
      "path": ["name"],
      "message": "Expected string, received number"
    }
  ],
  "data": null
}
```

## Example cURL Commands

### Get All Products
```bash
curl -X GET http://localhost:3000/api/products
```

### Get Product by ID
```bash
curl -X GET http://localhost:3000/api/product/550e8400-e29b-41d4-a716-446655440000
```

### Create Product
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iPhone 15",
    "storage": ["128GB", "256GB", "512GB"],
    "description": "Latest iPhone model with advanced features",
    "isNewProduct": true,
    "variant": [
      {
        "name": "Blue Titanium",
        "image": ["https://example.com/blue1.jpg"]
      }
    ],
    "price": {
      "originalPrice": 134000,
      "percentageDiscount": 5
    },
    "EmiOptions": [
      {
        "duration": 12,
        "interestRate": 0,
        "additionalCashback": 7500
      }
    ]
  }'
```

## Seed Data

To seed the database with sample data, you can use the create product endpoint with the example JSON provided above, or create a seed script to populate initial data.

## Notes

- All timestamps are automatically managed by Mongoose
- The `id` field is auto-generated using UUID v4
- `finalPrice` and `emiAmount` are automatically calculated before saving
- All API responses follow a consistent structure with `success`, `message`, and `data` fields
- Validation is performed using Zod schema before database operations


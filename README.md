# Core Store - E-commerce Platform

A full-stack e-commerce application built with React (TypeScript) frontend and Node.js/Express backend.

## Project Structure

```
Project/
├── backend/                          # Backend Server (Node.js/Express)
│   ├── config/                       # Configuration files
│   │   └── dbconnect.js              # MongoDB database connection
│   │
│   ├── controller/                   # Business logic controllers
│   │   ├── contactController.js      # Contact form handling
│   │   ├── emailController.js        # Email sending functionality
│   │   ├── productController.js      # Product CRUD operations
│   │   ├── uploadController.js       # File upload handling
│   │   └── userController.js        # User authentication & management
│   │
│   ├── middlewares/                  # Express middlewares
│   │   ├── auth.js                   # Authentication middleware
│   │   ├── authMiddleware.js         # Additional auth middleware
│   │   ├── errorHandler.js          # Global error handler
│   │   └── uploadImage.js            # Image upload middleware
│   │
│   ├── models/                        # MongoDB Mongoose models
│   │   ├── cartModel.js              # Shopping cart schema
│   │   ├── contactModel.js           # Contact messages schema
│   │   ├── orderModel.js             # Order schema
│   │   ├── productModel.js           # Product schema
│   │   └── userModel.js             # User schema
│   │
│   ├── routes/                       # API route definitions
│   │   ├── authRoutes.js             # Authentication routes
│   │   ├── contactRoutes.js         # Contact form routes
│   │   ├── productRoutes.js          # Product routes
│   │   ├── revenue.js                # Revenue tracking routes
│   │   ├── sale-products.js         # Sale products routes
│   │   └── uploadRoutes.js          # File upload routes
│   │
│   ├── utils/                        # Utility functions
│   │   ├── cloudinary.js             # Cloudinary image upload config
│   │   └── validateMangodbid.js      # MongoDB ID validation
│   │
│   ├── public/                       # Public static files
│   │   └── images/                   # Static images
│   │       ├── blogs/                # Blog images (empty)
│   │       └── products/             # Product images (35 files)
│   │
│   ├── uploads/                      # Uploaded files directory (empty)
│   │
│   ├── index.js                      # Main server entry point
│   ├── package.json                  # Backend dependencies
│   └── package-lock.json             # Dependency lock file
│
└── frontend/                         # Frontend Application (React + TypeScript)
    ├── public/                       # Public assets
    │   ├── assets/
    │   │   └── images/
    │   │       └── Logo.svg          # Application logo
    │   └── vite.svg                  # Vite logo
    │
    ├── src/                          # Source code
    │   ├── components/               # Reusable React components
    │   │   ├── AdminNav.tsx         # Admin navigation component
    │   │   ├── CheckoutProgress.tsx # Checkout progress indicator
    │   │   ├── Footer.tsx           # Footer component
    │   │   ├── Header.tsx           # Header/Navigation component
    │   │   └── ReviewForm.tsx       # Product review form
    │   │
    │   ├── Context/                  # React Context providers
    │   │   ├── cartContext.tsx      # Shopping cart state management
    │   │   ├── ReviewContext.tsx     # Product reviews state
    │   │   └── wishlistContext.tsx  # Wishlist state management
    │   │
    │   ├── pages/                    # Page components
    │   │   ├── admin/                # Admin panel pages
    │   │   │   ├── AdminContactMessages.tsx    # Contact messages management
    │   │   │   ├── AdminDashboard.tsx          # Admin dashboard
    │   │   │   ├── AdminOrders.tsx            # Order management
    │   │   │   ├── AdminProducts.tsx           # Product management
    │   │   │   └── AdminUserManagement.tsx     # User management
    │   │   │
    │   │   ├── Cart.tsx              # Shopping cart page
    │   │   ├── Checkout.tsx          # Checkout page
    │   │   ├── Contact.tsx           # Contact page
    │   │   ├── CreateAccount.tsx    # User registration page
    │   │   ├── ForgotPassword.tsx    # Password reset request
    │   │   ├── Home.tsx              # Home/Landing page
    │   │   ├── OrderConfirmation.tsx # Order confirmation page
    │   │   ├── OrderHistory.tsx      # User order history
    │   │   ├── ProductDetails.tsx    # Product detail page
    │   │   ├── ProductListing.tsx    # Product listing/catalog page
    │   │   ├── ResetPassword.tsx     # Password reset page
    │   │   ├── SignIn.tsx            # Login page
    │   │   ├── UserProfile.tsx       # User profile page
    │   │   ├── Warranty.tsx         # Warranty information page
    │   │   └── Wishlist.tsx          # Wishlist page
    │   │
    │   ├── utils/                    # Utility functions
    │   │   └── authUtils.tsx         # Authentication utilities
    │   │
    │   ├── App.css                   # Global styles
    │   ├── App.tsx                   # Main App component
    │   ├── index.css                 # Base styles
    │   └── main.tsx                  # Application entry point
    │
    ├── eslint.config.js              # ESLint configuration
    ├── index.html                    # HTML template
    ├── package.json                  # Frontend dependencies
    ├── package-lock.json             # Dependency lock file
    ├── postcss.config.js             # PostCSS configuration
    ├── tailwind.config.js            # Tailwind CSS configuration
    ├── tsconfig.json                 # TypeScript configuration
    ├── tsconfig.node.json            # TypeScript Node config
    └── vite.config.ts                # Vite build configuration
```

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer, Cloudinary
- **Email**: Nodemailer
- **Payment**: Cash on Delivery (COD) only
- **Other**: bcrypt, cors, morgan, cookie-parser

### Frontend
- **Framework**: React 19
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Ant Design, Lucide React
- **State Management**: React Context API
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Carousel**: Swiper, React Slick
- **HTTP Client**: Axios
- **Notifications**: React Toastify

## Key Features

### User Features
- User authentication (Sign up, Sign in, Password reset)
- Product browsing and search
- Shopping cart management
- Wishlist functionality
- Order placement and history
- Product reviews and ratings
- User profile management
- Contact form

### Admin Features
- Admin dashboard with analytics
- Product management (CRUD operations)
- Order management and status updates
- User management
- Contact messages management
- Revenue tracking

### Payment Integration
- Cash on Delivery (COD) payment method
- Order confirmation and tracking

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB database
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
# Create .env file with required environment variables
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5001)
- `MONGO_URL` - MongoDB connection string
- `JWT_SECRET` - JWT secret key
- `JWT_EXPIRE` - JWT expiration time
- `MAIL_ID` - Email address for sending emails
- `MP` - Email app password
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret
- `FRONTEND_ORIGIN` - Frontend URL

## API Endpoints

### Authentication
- `POST /api/user/register` - User registration
- `POST /api/user/login` - User login
- `POST /api/user/forgot-password-token` - Request password reset
- `POST /api/user/reset-password` - Reset password

### Products
- `GET /api/products` - Get all products (with filters, pagination)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Cart
- `GET /api/user/user-cart` - Get user cart
- `POST /api/user/cart` - Add to cart
- `PUT /api/user/cart/:productId` - Update cart item
- `DELETE /api/user/cart/:productId` - Remove from cart
- `DELETE /api/user/empty-cart` - Empty cart

### Orders
- `GET /api/user/get-orders` - Get user orders
- `GET /api/user/get-all-orders` - Get all orders (Admin)
- `PUT /api/user/order/update-order/:id` - Update order status (Admin)
- `POST /api/user/cart/create-order` - Create new order

### Contact
- `POST /api/contact` - Submit contact form
- `GET /api/contact` - Get all contact messages (Admin)
- `PUT /api/contact/:id` - Update contact message status (Admin)

### Revenue
- `GET /api/revenue/all` - Get revenue statistics (Admin)

### Sale Products
- `GET /api/sale-products` - Get all products on sale

### Payment

## Project Status

✅ Production-ready e-commerce platform with:
- Complete user authentication system
- Product management
- Shopping cart and wishlist
- Order processing
- Payment integration (Cash on Delivery)
- Admin dashboard
- Responsive design

## License

ISC

# E-commerce

# StockFlow – Inventory Management System

A full-stack inventory management application built using **Java, Spring Boot, React, and PostgreSQL**. StockFlow helps businesses manage products, categories, sellers, inventory transactions, and stock movement through a centralized dashboard.

## Live Demo

- **Frontend:** https://stockflow-frontend-brown.vercel.app
- **Backend API:** https://stockflow-backend-h5oy.onrender.com
- **API Documentation:** https://stockflow-backend-h5oy.onrender.com/swagger-ui/index.html

## Features

### Authentication and Authorization
- User registration and login
- JWT-based authentication
- Role-based access control
- Three user roles: ADMIN, MANAGER, and STAFF

### Product Management
- Create, view, update, and delete products
- Product search and pagination
- Low-stock identification
- Category association
- Reorder level management

### Category Management
- Create, view, update, and delete categories
- Manage product categories

### Seller Management
- Create, view, update, and delete seller records
- Seller information management

### Inventory Transactions
- Record stock IN and stock OUT transactions
- Associate transactions with products and sellers
- Maintain transaction history
- Track inventory movement

### Dashboard and Reports
- Total products, categories, and sellers
- Total stock and inventory value
- Low-stock statistics
- Inventory movement charts
- Product movement reports
- Recent transaction history

### Frontend Experience
- Responsive React interface
- Role-based UI permissions
- Loading indicators and error handling
- Retry functionality
- Form validation and confirmation dialogs

## Technology Stack

| Layer | Technologies |
|---|---|
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT |
| Database | PostgreSQL, Spring Data JPA, Hibernate |
| Frontend | React, JavaScript, Vite |
| Charts | Recharts |
| API Communication | Axios, REST APIs |
| Build Tool | Maven, npm |
| Backend Deployment | Render |
| Frontend Deployment | Vercel |
| Database Hosting | Neon PostgreSQL |
| API Documentation | Swagger / OpenAPI |

## Role-Based Access

| Feature | ADMIN | MANAGER | STAFF |
|---|---|---|---|
| View Dashboard | Yes | Yes | Yes |
| View Products | Yes | Yes | Yes |
| Create Products | Yes | Yes | No |
| Update Products | Yes | Yes | No |
| Delete Products | Yes | No | No |
| Manage Categories | Full CRUD | Create/Update/View | View Only |
| Manage Sellers | Full CRUD | Create/Update/View | View Only |
| Inventory Transactions | Yes | Yes | Yes |

## Architecture

StockFlow follows a client-server architecture.

```text
React Frontend
      |
      | REST API Requests
      | JWT Authentication
      |
Spring Boot Backend
      |
      | Spring Security
      | Controllers
      | Service Layer
      | Spring Data JPA
      |
PostgreSQL Database
```

The React frontend communicates with the Spring Boot backend through REST APIs. Spring Security validates JWT tokens and enforces role-based permissions. Spring Data JPA handles database operations with PostgreSQL.

## Project Structure

```text
StockFlow/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── routes/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Local Setup

### Prerequisites

- Java 21
- Maven
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd StockFlow
```

### 2. Configure the Backend

Create or configure the backend environment variables:

```properties
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/stockflow
SPRING_DATASOURCE_USERNAME=your_database_username
SPRING_DATASOURCE_PASSWORD=your_database_password
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRATION=86400000
```

Configure the application to use the appropriate Spring profile and ensure the PostgreSQL database exists.

### 3. Run the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at:

`http://localhost:8080`

### 4. Configure the Frontend

Create a `.env` file inside the frontend folder:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

### 5. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Security

- Passwords are stored using password hashing.
- JWT tokens are used for authenticated API requests.
- Role-based authorization protects restricted operations.
- Database credentials and JWT secrets are supplied through environment variables.
- Environment files containing secrets should never be committed to Git.



Java Backend Developer | Spring Boot | React | PostgreSQL

---

*StockFlow is a full-stack inventory management project developed to demonstrate backend development, REST API design, database management, authentication, and frontend integration.*
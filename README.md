# StockFlow – Inventory Management System

StockFlow is a full-stack inventory management system built using **Spring Boot, React, and PostgreSQL**. It helps businesses manage products, categories, sellers, inventory transactions, and stock movement through a centralized dashboard.

## Features

- **Authentication & Authorization:** JWT-based authentication with role-based access control (ADMIN, MANAGER, STAFF).
- **Product Management:** Create, update, delete, search, and paginate products.
- **Category Management:** Manage product categories.
- **Seller Management:** Manage seller information.
- **Inventory Transactions:** Record stock IN and OUT transactions.
- **Low Stock Detection:** Identify products that have reached their reorder level.
- **Dashboard & Reports:** View inventory statistics, recent transactions, and stock movement analytics.
- **API Documentation:** Interactive API documentation using Swagger/OpenAPI.

## Technology Stack

### Backend
- Java
- Spring Boot
- Spring Security
- JWT Authentication
- Spring Data JPA / Hibernate
- PostgreSQL
- Maven
- Swagger / OpenAPI

### Frontend
- React
- JavaScript
- React Router
- Axios
- CSS

## User Roles & Permissions

| Feature | ADMIN | MANAGER | STAFF |
|---|---|---|---|
| Dashboard | View | View | View |
| Products | Full Access | Create, Edit, View | View |
| Categories | Full Access | Create, Edit, View | View |
| Sellers | Full Access | Create, Edit, View | View |
| Transactions | Create, View | Create, View | Create, View |

## Project Structure

```text
StockFlow/
├── backend/
│   ├── src/
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── routes/
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Java 21 or compatible configured project JDK
- Node.js and npm
- PostgreSQL
- Maven

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd StockFlow
```

### 2. Configure the database

Create a PostgreSQL database for StockFlow.

Configure your database URL, username, password, and JWT secret in the backend configuration. Do not commit actual credentials or secrets to GitHub.

### 3. Run the backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend runs at:

`http://localhost:8080`

### 4. Run the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Documentation

Swagger UI is available at:

`http://localhost:8080/swagger-ui/index.html`

Use the **Authorize** button to provide a JWT Bearer token when testing protected API endpoints.

## Key Highlights

- Secure REST APIs using Spring Security and JWT.
- Role-based authorization for different user types.
- Relational database design using PostgreSQL and JPA.
- Pagination, search, and low-stock detection.
- Inventory tracking through IN and OUT transactions.
- Interactive React dashboard with inventory analytics.

## Author

Developed as a full-stack portfolio project using Java, Spring Boot, React, and PostgreSQL.

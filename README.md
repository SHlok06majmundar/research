# Medical Research Program Management System

A comprehensive full-stack application for managing medical research programs and participants with audit logging capabilities.

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Angular App    │────▶│ Research Service │────▶│  Audit Service  │
│   (Port 4200)   │     │   (Port 8081)    │     │   (Port 8082)   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                              │                        │
                              ▼                        ▼
                        ┌──────────┐            ┌──────────┐
                        │ H2 DB    │            │ H2 DB    │
                        │(Research)│            │ (Audit)  │
                        └──────────┘            └──────────┘
                              │                        ▲
                              └────── RabbitMQ ────────┘
```

## 🚀 Features

### Backend (Spring Boot Microservices)
- **Research Service** (Port 8081)
  - User authentication with JWT
  - CRUD operations for Research Programs
  - CRUD operations for Research Participants
  - File attachment upload/download
  - Delete event publishing to RabbitMQ

- **Audit Service** (Port 8082)
  - RabbitMQ listener for delete events
  - Audit log storage and retrieval
  - Search and filter capabilities

### Frontend (Angular 17)
- Modern, responsive UI with glassmorphism design
- User registration and login
- Dashboard with statistics
- Program management (create, edit, delete)
- Participant management
- File upload with drag & drop
- Audit log viewer

### Non-Functional Features
- **Authentication**: JWT-based authentication
- **Authorization**: Role-based access control (USER, ADMIN)
- **Encryption**: BCrypt password encryption
- **Audit**: Delete operations logged to separate service
- **Logging**: SLF4J logging with file output
- **CORS**: Configured for cross-origin requests

## 📋 Prerequisites

- **JDK 17+**
- **Node.js 18+**
- **Maven 3.6+**
- **RabbitMQ** (optional, for message queue functionality)

## 🛠️ Setup Instructions

### 1. Install RabbitMQ (Optional but Recommended)

**Windows:**
```bash
# Using Chocolatey
choco install rabbitmq

# Or download from: https://www.rabbitmq.com/download.html
```

**Start RabbitMQ:**
```bash
rabbitmq-server
```

> **Note:** If RabbitMQ is not running, the application will still work but delete events won't be published to the audit service. You'll see a warning in the logs.

### 2. Start Research Service (Microservice 1)

```bash
cd research-service
mvn spring-boot:run
```

The service will start on http://localhost:8081

**H2 Console:** http://localhost:8081/h2-console
- JDBC URL: `jdbc:h2:mem:researchdb`
- Username: `sa`
- Password: (empty)

### 3. Start Audit Service (Microservice 2)

```bash
cd audit-service
mvn spring-boot:run
```

The service will start on http://localhost:8082

**H2 Console:** http://localhost:8082/h2-console
- JDBC URL: `jdbc:h2:mem:auditdb`
- Username: `sa`
- Password: (empty)

### 4. Start Angular Frontend

```bash
cd frontend
npm install
ng serve
```

The application will be available at http://localhost:4200

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |

### Research Program Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/programs` | List all programs |
| GET | `/api/programs/{id}` | Get program by ID |
| POST | `/api/programs` | Create new program |
| PUT | `/api/programs/{id}` | Update program |
| DELETE | `/api/programs/{id}` | Delete program |
| GET | `/api/programs/{id}/attachment` | Download attachment |

### Participant Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/programs/{id}/participants` | List participants |
| POST | `/api/programs/{id}/participants` | Add participant |
| PUT | `/api/participants/{id}` | Update participant |
| DELETE | `/api/participants/{id}` | Delete participant |

### Audit Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/audit` | List all audit logs |
| GET | `/api/audit/{id}` | Get audit log by ID |
| GET | `/api/audit/entity-type/{type}` | Filter by entity type |
| GET | `/api/audit/search?keyword=x` | Search audit logs |

## 🔐 Security

### JWT Authentication Flow
1. User registers or logs in
2. Server returns JWT token
3. Client stores token in localStorage
4. Client includes token in Authorization header
5. Server validates token on each request

### Password Encryption
- Passwords are encrypted using BCrypt
- Salt is automatically generated

## 📁 Project Structure

```
assign-task/
├── research-service/           # Backend Microservice 1
│   ├── src/main/java/com/research/
│   │   ├── config/            # Security, RabbitMQ, File configs
│   │   ├── controller/        # REST controllers
│   │   ├── dto/               # Data transfer objects
│   │   ├── entity/            # JPA entities
│   │   ├── exception/         # Exception handlers
│   │   ├── repository/        # JPA repositories
│   │   ├── security/          # JWT, filters
│   │   └── service/           # Business logic
│   └── pom.xml
│
├── audit-service/              # Backend Microservice 2
│   ├── src/main/java/com/audit/
│   │   ├── config/            # RabbitMQ, CORS configs
│   │   ├── controller/        # REST controllers
│   │   ├── dto/               # Data transfer objects
│   │   ├── entity/            # JPA entities
│   │   ├── listener/          # RabbitMQ listeners
│   │   ├── repository/        # JPA repositories
│   │   └── service/           # Business logic
│   └── pom.xml
│
├── frontend/                   # Angular Frontend
│   ├── src/app/
│   │   ├── core/              # Guards, interceptors, services
│   │   ├── features/          # Feature modules
│   │   │   ├── auth/          # Login, Register
│   │   │   ├── dashboard/     # Dashboard
│   │   │   ├── programs/      # Program management
│   │   │   └── audit/         # Audit logs
│   │   └── shared/            # Models, shared components
│   └── package.json
│
└── README.md
```

## 🧪 Testing

### Backend Tests
```bash
cd research-service
mvn test

cd audit-service
mvn test
```

### Frontend Tests
```bash
cd frontend
ng test
```

## 🎨 UI Features

- **Dark Theme** with gradient backgrounds
- **Glassmorphism** effects
- **Responsive Design** for all screen sizes
- **Smooth Animations** and transitions
- **Drag & Drop** file upload
- **Real-time Search** and filtering

## 📝 Sample Data

After starting the application:

1. Register a new account at http://localhost:4200/register
2. Login with your credentials
3. Create a new research program
4. Add participants to the program
5. Delete a program or participant to see audit logs

## 🔧 Configuration

### Research Service (`application.yml`)
```yaml
server:
  port: 8081
app:
  jwt:
    secret: your-secret-key
    expiration: 86400000  # 24 hours
  file:
    upload-dir: ./uploads
```

### Audit Service (`application.yml`)
```yaml
server:
  port: 8082
spring:
  rabbitmq:
    host: localhost
    port: 5672
```

### Frontend (`environment.ts`)
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8081/api',
  auditApiUrl: 'http://localhost:8082/api'
};
```

## 📞 Support

For any issues or questions, please create an issue in the repository.

## 📄 License

This project is licensed under the MIT License.

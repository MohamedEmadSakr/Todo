# Todo Application

A simple Node.js application that performs CRUD operations on a To-do list, storing data in a MySQL database. The entire solution runs in Docker containers orchestrated with Docker Compose.

## Features

- Create, Read, Update, and Delete To-do items
- MySQL database for data persistence
- Docker containerization
- Docker Compose orchestration
- Automated startup script

## Prerequisites

- Docker installed and running
- Docker Compose installed (or Docker Compose v2)
- Bash shell (for running startup script)

## Project Structure

```
todo-app/
├── server.js           # Main Node.js application
├── package.json        # Node.js dependencies
├── Dockerfile          # Docker image configuration
├── docker-compose.yml  # Docker Compose configuration
├── startup.sh          # Startup automation script
├── .dockerignore       # Files to ignore in Docker build
└── README.md          # This file
```

## Quick Start

### Option 1: Using the Startup Script (Recommended)

1. Make the startup script executable:
   ```bash
   chmod +x startup.sh
   ```

2. Run the startup script:
   ```bash
   ./startup.sh
   ```

The script will:
- Check Docker installation
- Build the Node.js Docker image
- Create Docker network and volumes
- Start MySQL and Node.js containers
- Display service status and API endpoints

### Option 2: Manual Docker Compose
#!/usr/bin/env markdown
# Todo Application

A simple Node.js application that performs CRUD operations on a To-do list, storing data in a MySQL database. The entire solution runs in Docker containers orchestrated with Docker Compose.

## Features

- Create, Read, Update, and Delete To-do items
- MySQL database for data persistence
- Docker containerization
- Docker Compose orchestration
- Automated startup script

## Prerequisites

- Docker installed and running
- Docker Compose installed (or Docker Compose v2)
- Bash shell (for running startup script)

## Project Structure

```
todo-app/
├── server.js           # Main Node.js application
├── package.json        # Node.js dependencies
├── Dockerfile          # Docker image configuration
├── docker-compose.yml  # Docker Compose configuration
├── startup.sh          # Startup automation script
├── .dockerignore       # Files to ignore in Docker build
└── README.md           # This file
```

## Quick Start

### Option 1: Using the Startup Script (Recommended)

1. Make the startup script executable:
   ```bash
   chmod +x startup.sh
   ```

2. Run the startup script:
   ```bash
   ./startup.sh
   ```

The script will:
- Check Docker installation
- Build the Node.js Docker image
- Create Docker network and volumes
- Start MySQL and Node.js containers
- Display service status and API endpoints

### Option 2: Manual Docker Compose

1. Build and start containers:
   ```bash
   docker-compose up -d --build
   ```

2. View logs:
   ```bash
   docker-compose logs -f
   ```

## API Endpoints

The application runs on port **10279** on the host machine (mapped to port 8080 inside the container).

### Base URL
```
http://localhost:10279
```

### Endpoints

#### 1. Create To-do Item
- **Method:** `POST`
- **URL:** `/api/todos`
- **Body:**
  ```json
  {
    "title": "Complete project",
    "description": "Finish the todo application",
    "completed": false
  }
  ```
- **Response:** `201 Created`
  ```json
  {
    "message": "To-do item created successfully",
    "data": {
      "id": 1,
      "title": "Complete project",
      "description": "Finish the todo application",
      "completed": false,
      "created_at": "2024-01-01T12:00:00.000Z",
      "updated_at": "2024-01-01T12:00:00.000Z"
    }
  }
  ```

#### 2. Get All To-do Items
- **Method:** `GET`
- **URL:** `/api/todos`
- **Response:** `200 OK`
  ```json
  {
    "message": "To-do items retrieved successfully",
    "data": [...],
    "count": 2
  }
  ```

#### 3. Get Single To-do Item
- **Method:** `GET`
- **URL:** `/api/todos/:id`
- **Response:** `200 OK` or `404 Not Found`

#### 4. Update To-do Item
- **Method:** `PUT`
- **URL:** `/api/todos/:id`
- **Body:** (at least one field required)
  ```json
  {
    "title": "Updated title",
    "description": "Updated description",
    "completed": true
  }
  ```
- **Response:** `200 OK` or `404 Not Found`

#### 5. Delete To-do Item
- **Method:** `DELETE`
- **URL:** `/api/todos/:id`
- **Response:** `200 OK` or `404 Not Found`

#### 6. Health Check
- **Method:** `GET`
- **URL:** `/health`
- **Response:** `200 OK`

## Docker Configuration

### Ports
- **Node.js App:** Exposes port 10279 on host → 8080 in container
- **MySQL:** No ports exposed to host (only accessible within Docker network)

### Database
- **Host:** `mysql` (service name in Docker network)
- **User:** `root`
- **Password:** `password`
- **Database:** `todo_db`
- **Data Persistence:** MySQL data is stored in a Docker volume (`mysql_data`)

### Network
- All services run on a custom bridge network (`todo-network`)
- MySQL is only accessible to the Node.js application

## Testing the API

### Using cURL

1. **Create a todo:**
   ```bash
   curl -X POST http://localhost:10279/api/todos \\
     -H "Content-Type: application/json" \\
     -d '{"title": "Test todo", "description": "This is a test"}'
   ```

2. **Get all todos:**
   ```bash
   curl http://localhost:10279/api/todos
   ```

3. **Get a specific todo:**
   ```bash
   curl http://localhost:10279/api/todos/1
   ```

4. **Update a todo:**
   ```bash
   curl -X PUT http://localhost:10279/api/todos/1 \\
     -H "Content-Type: application/json" \\
     -d '{"completed": true}'
   ```

5. **Delete a todo:**
   ```bash
   curl -X DELETE http://localhost:10279/api/todos/1
   ```

## Managing Containers

### View logs
```bash
docker-compose logs -f
```

### View logs for specific service
```bash
docker-compose logs -f app
docker-compose logs -f mysql
```

### Stop containers
```bash
docker-compose down
```

### Stop and remove volumes (⚠️ This will delete all data)
```bash
docker-compose down -v
```

### Restart containers
```bash
docker-compose restart
```

## Error Handling

The application handles various error scenarios:
- Invalid input validation
- Missing required fields
- Non-existent resources (404)
- Database connection errors
- Server errors (500)

All errors return appropriate HTTP status codes with descriptive error messages.

## Decision-Making Process

### Technology Choices
1. **Express.js:** Lightweight and popular Node.js framework
2. **MySQL2:** Modern MySQL client with Promise support
3. **Docker Compose:** Simplifies multi-container orchestration
4. **Connection Pooling:** Improves database connection management

### Architecture Decisions
1. **Separate Docker network:** Ensures MySQL is only accessible to the app
2. **Docker volumes:** Persists MySQL data between container restarts
3. **Health checks:** Ensures MySQL is ready before starting the app
4. **Input validation:** Prevents invalid data from being stored
5. **Error handling:** Provides meaningful error messages to clients

### Security Considerations
- Secrets are hardcoded as per requirements (not for production use)
- MySQL not exposed to host (only accessible within Docker network)
- Input validation to prevent SQL injection (using parameterized queries)

## Troubleshooting

### Containers not starting
- Check if Docker is running: `docker info`
- Check logs: `docker-compose logs`
- Ensure ports 10279 is not in use

### Database connection errors
- Wait a few seconds for MySQL to fully initialize
- Check MySQL logs: `docker-compose logs mysql`
- Verify network connectivity: `docker network inspect todo-network`

### Application errors
- Check application logs: `docker-compose logs app`
- Verify environment variables in `docker-compose.yml`
- Ensure database is healthy: `docker-compose ps`

## License

ISC


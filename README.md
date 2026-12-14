# Todo Backend API

A simple Todo list REST API built with **Node.js, Express, TypeScript and MySQL**.

> **Important:** This image contains only the API. It does **not** include MySQL. You must provide a MySQL server and pass its connection details as environment variables. The easiest way is the Docker Compose file below.

## Quick start (Docker Compose)

Create a new empty folder with these 3 files.

**docker-compose.yml**

```yaml
services:
  db:
    image: mysql:8.4
    restart: unless-stopped
    env_file:
      - .env
    volumes:
      - mysql_data:/var/lib/mysql
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    healthcheck:
      test:
        - CMD-SHELL
        - 'mysqladmin ping -h 127.0.0.1 -u root -p"$${MYSQL_ROOT_PASSWORD}" --silent'
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 20s

  api:
    image: hassangadhawala/todo-backend:latest
    restart: unless-stopped
    ports:
      - "3000:3000"
    env_file:
      - .env
    environment:
      MYSQL_HOST: db
    depends_on:
      db:
        condition: service_healthy

volumes:
  mysql_data:
```

**.env**

```dotenv
PORT=3000
MYSQL_ROOT_PASSWORD=change_this_root_password
MYSQL_DATABASE=todo_db
MYSQL_USER=todo_user
MYSQL_PASSWORD=change_this_password
```

**init.sql**

```sql
CREATE TABLE IF NOT EXISTS todos (
  id BIGINT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  isDone BOOLEAN NOT NULL DEFAULT FALSE
);
```

Then run:

```bash
docker compose up
```

When you see `Connected to database!`, the API is available at `http://localhost:3000`.

To stop it, run `docker compose down` (add `-v` to also delete the database data).

## Environment variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `MYSQL_HOST` | No | `localhost` | MySQL hostname (use `db` with the compose file above) |
| `MYSQL_PORT` | No | `3306` | MySQL port |
| `MYSQL_USER` | Yes | - | MySQL username |
| `MYSQL_PASSWORD` | Yes | - | MySQL password |
| `MYSQL_DATABASE` | Yes | - | Database name |
| `PORT` | No | `3000` | Port the API listens on |

If a required variable is missing, the container exits with a message naming it.

## API endpoints

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/` | - | Get all todos |
| POST | `/` | `{"id": 1, "title": "Buy milk", "isDone": false}` | Create a todo, or update it if the id already exists |
| DELETE | `/:id` | - | Delete a todo by id |

### Examples (PowerShell)

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/ -ContentType "application/json" -Body '{"id":1,"title":"Test","isDone":false}'
Invoke-RestMethod http://localhost:3000/
Invoke-RestMethod -Method Delete -Uri http://localhost:3000/1
```

### Examples (bash)

```bash
curl -X POST http://localhost:3000/ -H "Content-Type: application/json" -d '{"id":1,"title":"Test","isDone":false}'
curl http://localhost:3000/
curl -X DELETE http://localhost:3000/1
```

## Using your own MySQL server

If you already have MySQL, skip the `db` service and pass your details:

```bash
docker run -p 3000:3000 \
  -e MYSQL_HOST=your-mysql-host \
  -e MYSQL_USER=your_user \
  -e MYSQL_PASSWORD=your_password \
  -e MYSQL_DATABASE=your_database \
  hassangadhawala/todo-backend:latest
```

Create the `todos` table first using the SQL in `init.sql` above.

If MySQL runs on your own computer, use `host.docker.internal` as `MYSQL_HOST`.

## Notes

- Do not use `localhost` as `MYSQL_HOST` inside Docker. It points to the API container itself, not to MySQL.
- Change the default passwords before using this anywhere other than local development.
- Exposed port: `3000`

## Source code

https://github.com/HassanGadhawala/todo-backend-docker

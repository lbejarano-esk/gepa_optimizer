# Development Setup

## Running the Application

### Backend (Docker)

The backend runs in Docker and includes the FastAPI server.

```bash
# Development
docker-compose up -d

# Production
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose logs -f backend

# Stop the backend
docker-compose down
```

The backend will be available at `http://localhost:8000`

### Frontend (Local)

The frontend runs locally with hot-reloading for instant updates.

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (first time only)
npm install
# or with bun
bun install

# Start the development server
npm run dev
# or with bun
bun run dev
```

The frontend will be available at `http://localhost:5173`

### Production Frontend Build

For production deployment, build the frontend separately:

```bash
cd frontend
npm run build
# or with bun
bun run build
```

The built files will be in `frontend/dist/` and can be served by any static file server (nginx, Apache, CDN, etc.)

## Environment Variables

### Development

Create a `.env` file in the root directory with:

```
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
```

### Production

For production, also set:

```
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

## Hot Reloading

With this setup:

- **Frontend changes** are instantly reflected in the browser (no rebuild needed)
- **Backend changes** require restarting the Docker container: `docker-compose restart backend`

## Port Configuration

- Backend API: `http://localhost:8000`
- Frontend Dev Server: `http://localhost:5173`
- API requests from frontend are proxied to backend automatically

## Architecture

Both development and production setups now run:

- **Backend**: In Docker (FastAPI + Python)
- **Frontend**: Locally or as static build (React + Vite)

This provides maximum flexibility and hot-reloading during development.

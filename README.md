# GEPA Optimizer

A production-ready web application for automated DSPy program generation and optimization using GEPA (Generalized Expectation-based Prompt Adaptation).

## 🚀 Features

- **Multi-Step Wizard Interface**: Intuitive 6-step workflow for optimizing DSPy programs
- **File Upload & Management**: Support for JSON/CSV training data and PDF context documents
- **AI-Powered Code Generation**: Automatic DSPy code generation using Claude AI
- **Real-Time Optimization**: WebSocket-based progress tracking for GEPA optimization
- **Production-Ready**: Dockerized deployment with nginx, health checks, and logging
- **Modern Tech Stack**: FastAPI backend + React/TypeScript frontend with TailwindCSS

## 📋 Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                    │
│  - Multi-step wizard (6 steps)                      │
│  - File upload components                           │
│  - Editable data tables                             │
│  - Progress indicators                              │
│  - Results visualization                            │
└──────────────────┬──────────────────────────────────┘
                   │ HTTP / WebSocket
┌──────────────────▼──────────────────────────────────┐
│                 FastAPI Backend                     │
│  - File handling & storage                          │
│  - LLM integration (Claude)                         │
│  - DSPy/GEPA execution environment                  │
│  - WebSocket progress streaming                     │
│  - Session/state management                         │
└──────────────────┬──────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────┐
│              Execution Environment                  │
│  - Sandboxed Python executor                        │
│  - Temp workspace for generated code                │
│  - Result capture and validation                    │
└─────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

### Backend

- **FastAPI** - Modern Python web framework
- **Anthropic Claude** - AI code generation
- **DSPy** - Program synthesis framework
- **WebSockets** - Real-time communication
- **PyPDF2** - PDF processing

### Frontend

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Lucide React** - Icons
- **Axios** - HTTP client

### Infrastructure

- **Docker & Docker Compose** - Containerization
- **Nginx** - Reverse proxy & static serving
- **Redis** (optional) - Session management

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- API Keys:
  - Anthropic API Key (for Claude)
  - OpenAI API Key (for GPT models)

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd gepa_optimizer
```

2. **Set up environment variables**

```bash
cp .env.example .env
# Edit .env and add your API keys
```

3. **Start with Docker Compose**

```bash
# Development
docker-compose up --build

# Production
docker-compose -f docker-compose.prod.yml up --build -d
```

4. **Access the application**

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## 📖 Usage Guide

### Step 1: Upload Training Data

Upload a JSON or CSV file containing your training examples with `input` and `output` fields.

**Example JSON format:**

```json
[
  {
    "id": "example_1",
    "input": "What is the capital of France?",
    "output": "Paris"
  },
  {
    "id": "example_2",
    "input": "What is 2+2?",
    "output": "4"
  }
]
```

### Step 2: Augment Data

- Upload PDF context documents for each example
- Edit input/output fields as needed
- Add additional context information

### Step 3: Split Dataset

Configure train/validation/test split ratios:

- Training: 70% (default)
- Validation: 15% (default)
- Test: 15% (default)

### Step 4: Generate Code

- Define output schema fields
- Generate DSPy code using Claude AI
- Review and edit generated code
- Save for optimization

### Step 5: Run Optimization

Configure GEPA parameters:

- Max iterations (default: 50)
- Temperature (default: 0.7)
- Model selection (GPT-4o, GPT-4o-mini, etc.)

Monitor real-time progress via WebSocket connection.

### Step 6: View Results

- Download optimization results
- Review performance metrics
- Start new optimization session

## 🔧 Development

### Local Development (without Docker)

**Backend:**

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

### Project Structure

```
gepa_optimizer/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── Dockerfile          # Backend container
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── api/           # API client
│   │   ├── types.ts       # TypeScript types
│   │   ├── App.tsx        # Main app component
│   │   └── main.tsx       # Entry point
│   ├── package.json       # Node dependencies
│   ├── Dockerfile         # Frontend container
│   ├── nginx.conf         # Nginx configuration
│   └── vite.config.ts     # Vite configuration
├── docker-compose.yml      # Development compose
├── docker-compose.prod.yml # Production compose
├── .env.example           # Environment template
└── README.md
```

## 🔐 Environment Variables

| Variable            | Description                   | Required |
| ------------------- | ----------------------------- | -------- |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude  | Yes      |
| `OPENAI_API_KEY`    | OpenAI API key for GPT models | Yes      |
| `ALLOWED_ORIGINS`   | CORS allowed origins          | No       |
| `VITE_API_URL`      | Frontend API URL              | No       |
| `VITE_WS_URL`       | Frontend WebSocket URL        | No       |

## 🚢 Production Deployment

### Using Docker Compose (Recommended)

```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down
```

### Features in Production Mode

- ✅ Multi-stage Docker builds for optimized images
- ✅ Nginx reverse proxy with caching
- ✅ Health checks for all services
- ✅ Resource limits (CPU/Memory)
- ✅ Log rotation
- ✅ Redis for session management
- ✅ Security headers
- ✅ Gzip compression

### Cloud Deployment Options

**Option 1: AWS ECS/Fargate**

- Use `docker-compose.prod.yml` as reference
- Deploy containers to ECS
- Use ALB for load balancing
- Store secrets in AWS Secrets Manager

**Option 2: Railway/Render**

- Connect GitHub repository
- Set environment variables
- Deploy backend and frontend separately

**Option 3: DigitalOcean App Platform**

- Import from GitHub
- Configure build settings
- Set environment variables

## 🧪 API Documentation

Once running, visit:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Key Endpoints

- `POST /api/upload-training-data` - Upload training data
- `POST /api/upload-context/{session_id}/{example_id}` - Upload context
- `POST /api/split-dataset/{session_id}` - Split dataset
- `POST /api/generate-code/{session_id}` - Generate DSPy code
- `WS /ws/optimize/{session_id}` - WebSocket for optimization
- `GET /api/results/{session_id}` - Get optimization results

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Troubleshooting

### Common Issues

**Issue: Frontend can't connect to backend**

- Ensure both containers are running: `docker-compose ps`
- Check network connectivity: `docker network ls`
- Verify CORS settings in backend

**Issue: WebSocket connection fails**

- Check nginx WebSocket proxy configuration
- Verify firewall rules allow WebSocket connections
- Ensure backend is accessible on port 8000

**Issue: Out of memory during optimization**

- Increase Docker memory limits in `docker-compose.prod.yml`
- Reduce `max_iterations` in optimization config
- Use smaller model (e.g., gpt-4o-mini)

## 📧 Support

For issues and questions:

- Open an issue on GitHub
- Check existing documentation
- Review API docs at `/docs`

## 🙏 Acknowledgments

- DSPy framework by Stanford NLP
- Anthropic Claude for code generation
- FastAPI and React communities

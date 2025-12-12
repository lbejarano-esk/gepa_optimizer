import json
import logging
import os
import subprocess
import tempfile
import uuid
from datetime import datetime
from typing import Dict, List, Optional

import anthropic
from fastapi import FastAPI, HTTPException, UploadFile, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

print("HOLAssss")
# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="GEPA Optimizer API", version="1.0.0")

# CORS configuration for production
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000"
    ).split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session storage (use Redis in production)
sessions: Dict[str, dict] = {}


# Pydantic models
class OutputSchema(BaseModel):
    fields: Dict[str, str]


class OptimizationConfig(BaseModel):
    max_iterations: int = 50
    temperature: float = 0.7
    model: str = "gpt-4o-mini"


class Example(BaseModel):
    id: str
    input: str
    output: str
    context: Optional[str] = None


class CodeUpdate(BaseModel):
    code: str


def generate_session_id() -> str:
    """Generate unique session ID"""
    return str(uuid.uuid4())


@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "healthy", "service": "GEPA Optimizer API"}


@app.get("/api/debug/sessions")
async def debug_sessions():
    """Debug endpoint to check active sessions"""
    return {"active_sessions": list(sessions.keys()), "count": len(sessions)}


@app.post("/api/upload-training-data")
async def upload_training_data(file: UploadFile):
    """Parse JSON/CSV and return structured examples"""
    try:
        content = await file.read()

        # Parse based on file type
        if file.filename.endswith(".json"):
            examples = json.loads(content)
        elif file.filename.endswith(".csv"):
            # Parse CSV (implement CSV parsing)
            import csv
            import io

            csv_content = content.decode("utf-8")
            reader = csv.DictReader(io.StringIO(csv_content))
            examples = [row for row in reader]
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format")

        # Generate session
        session_id = generate_session_id()

        # Add IDs to examples if not present
        for i, example in enumerate(examples):
            if "id" not in example:
                example["id"] = f"example_{i}"

        sessions[session_id] = {
            "examples": examples,
            "context_files": {},
            "created_at": datetime.utcnow().isoformat(),
            "status": "initialized",
        }

        logger.info(f"Created session {session_id} with {len(examples)} examples")

        return {"session_id": session_id, "examples": examples, "count": len(examples)}

    except Exception as e:
        logger.error(f"Error uploading training data: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/upload-context/{session_id}/{example_id}")
async def upload_context(session_id: str, example_id: str, file: UploadFile):
    """Upload PDF/text context for specific example"""
    try:
        if session_id not in sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        content = await file.read()

        # Extract text from PDF if needed
        if file.filename.endswith(".pdf"):
            import io

            import PyPDF2

            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            text = ""
            for page in pdf_reader.pages:
                text += page.extract_text()
        else:
            text = content.decode("utf-8")

        # Store context
        if "context_files" not in sessions[session_id]:
            sessions[session_id]["context_files"] = {}

        sessions[session_id]["context_files"][example_id] = {
            "filename": file.filename,
            "content": text,
            "uploaded_at": datetime.utcnow().isoformat(),
        }

        # Update example with context
        for example in sessions[session_id]["examples"]:
            if example.get("id") == example_id:
                example["context"] = text
                break

        logger.info(
            f"Uploaded context for example {example_id} in session {session_id}"
        )

        return {"status": "success", "example_id": example_id}

    except Exception as e:
        logger.error(f"Error uploading context: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/update-examples/{session_id}")
async def update_examples(session_id: str, examples: List[Example]):
    """Update examples after user edits"""
    try:
        if session_id not in sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        sessions[session_id]["examples"] = [ex.dict() for ex in examples]
        logger.info(f"Updated {len(examples)} examples in session {session_id}")

        return {"status": "success", "count": len(examples)}

    except Exception as e:
        logger.error(f"Error updating examples: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/split-dataset/{session_id}")
async def split_dataset(
    session_id: str, train_ratio: float = 0.7, val_ratio: float = 0.15
):
    """Split dataset into train/val/test sets"""
    try:
        if session_id not in sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        examples = sessions[session_id]["examples"]
        total = len(examples)

        train_size = int(total * train_ratio)
        val_size = int(total * val_ratio)

        import random

        shuffled = examples.copy()
        random.shuffle(shuffled)

        split = {
            "train": shuffled[:train_size],
            "val": shuffled[train_size : train_size + val_size],
            "test": shuffled[train_size + val_size :],
        }

        sessions[session_id]["split"] = split
        logger.info(
            f"Split dataset in session {session_id}: train={len(split['train'])}, val={len(split['val'])}, test={len(split['test'])}"
        )

        return {
            "train": len(split["train"]),
            "val": len(split["val"]),
            "test": len(split["test"]),
            "split": split,
        }

    except Exception as e:
        logger.error(f"Error splitting dataset: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/generate-code/{session_id}")
async def generate_code(session_id: str, schema: OutputSchema):
    """Use Claude to generate DSPy classes based on output schema"""
    try:
        if session_id not in sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise HTTPException(
                status_code=500, detail="ANTHROPIC_API_KEY not configured"
            )

        client = anthropic.Anthropic(api_key=api_key, max_retries=2)

        # Get example data for context
        examples = sessions[session_id].get("examples", [])
        example_str = json.dumps(examples[:2], indent=2) if examples else "[]"

        prompt = f"""Generate production-ready Python code for a DSPy program based on this schema:

Output Schema:
{json.dumps(schema.fields, indent=2)}

Example Data:
{example_str}

Requirements:
1. Create a Signature class with the specified output fields
2. Create a Module class using ChainOfThought or ReAct
3. Create a metric function using cosine similarity for evaluation
4. Create a metric_with_feedback function for GEPA optimization
5. Include proper error handling and logging
6. Add type hints and docstrings
7. Make it production-ready with proper imports

Follow DSPy best practices and return complete, executable code."""

        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=8000,
            messages=[{"role": "user", "content": prompt}],
        )

        generated_code = message.content[0].text

        # Extract code from markdown if present
        if "```python" in generated_code:
            generated_code = (
                generated_code.split("```python")[1].split("```")[0].strip()
            )

        # Store in session
        sessions[session_id]["generated_code"] = generated_code
        sessions[session_id]["schema"] = schema.fields

        logger.info(f"Generated code for session {session_id}")

        return {"code": generated_code, "schema": schema.fields}

    except Exception as e:
        logger.error(f"Error generating code: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/update-code/{session_id}")
async def update_code(session_id: str, code_update: CodeUpdate):
    """Update generated code after user edits"""
    try:
        logger.info(f"Update code request for session {session_id}")
        logger.info(f"Active sessions: {list(sessions.keys())}")

        if session_id not in sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        sessions[session_id]["generated_code"] = code_update.code
        logger.info(f"Updated code for session {session_id}")

        return {"status": "success"}

    except Exception as e:
        logger.error(f"Error updating code: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


async def run_optimization(
    session_id: str, websocket: WebSocket, config: OptimizationConfig
):
    """Execute GEPA optimization in subprocess"""
    try:
        session = sessions[session_id]

        await websocket.send_json(
            {"type": "progress", "value": 0, "message": "Starting optimization..."}
        )

        # Create temporary workspace
        with tempfile.TemporaryDirectory() as tmpdir:
            # Write generated code
            code_file = os.path.join(tmpdir, "program.py")
            with open(code_file, "w") as f:
                f.write(session["generated_code"])

            # Write data
            data_file = os.path.join(tmpdir, "data.json")
            with open(data_file, "w") as f:
                json.dump(session.get("split", session["examples"]), f)

            # Write config
            config_file = os.path.join(tmpdir, "config.json")
            with open(config_file, "w") as f:
                json.dump(config.dict(), f)

            await websocket.send_json(
                {
                    "type": "progress",
                    "value": 10,
                    "message": "Workspace created, starting execution...",
                }
            )

            # Execute with timeout
            process = subprocess.Popen(
                ["python", "program.py"],
                cwd=tmpdir,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
            )

            # Stream output
            progress = 10
            while True:
                output = process.stdout.readline()
                if output == "" and process.poll() is not None:
                    break
                if output:
                    progress = min(progress + 5, 90)
                    await websocket.send_json(
                        {
                            "type": "progress",
                            "value": progress,
                            "message": output.strip(),
                        }
                    )

            # Get final result
            returncode = process.poll()
            stderr = process.stderr.read()

            if returncode == 0:
                # Read results if available
                results_file = os.path.join(tmpdir, "results.json")
                if os.path.exists(results_file):
                    with open(results_file, "r") as f:
                        results = json.load(f)
                else:
                    results = {"status": "completed"}

                sessions[session_id]["results"] = results

                await websocket.send_json(
                    {
                        "type": "complete",
                        "value": 100,
                        "message": "Optimization completed successfully!",
                        "results": results,
                    }
                )
            else:
                await websocket.send_json(
                    {"type": "error", "message": f"Optimization failed: {stderr}"}
                )

    except Exception as e:
        logger.error(f"Error in optimization: {str(e)}")
        await websocket.send_json({"type": "error", "message": str(e)})


@app.websocket("/ws/optimize/{session_id}")
async def optimize_websocket(websocket: WebSocket, session_id: str):
    """Stream optimization progress via WebSocket"""
    await websocket.accept()

    try:
        if session_id not in sessions:
            await websocket.send_json({"type": "error", "message": "Session not found"})
            await websocket.close()
            return

        # Receive config
        config_data = await websocket.receive_json()
        config = OptimizationConfig(**config_data)

        # Run optimization
        await run_optimization(session_id, websocket, config)

    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        await websocket.send_json({"type": "error", "message": str(e)})
    finally:
        await websocket.close()


@app.get("/api/results/{session_id}")
async def get_results(session_id: str):
    """Get optimization results"""
    try:
        if session_id not in sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        results = sessions[session_id].get("results", {})
        return results

    except Exception as e:
        logger.error(f"Error getting results: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/session/{session_id}")
async def get_session(session_id: str):
    """Get session data"""
    try:
        if session_id not in sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        return sessions[session_id]

    except Exception as e:
        logger.error(f"Error getting session: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
    uvicorn.run(app, host="0.0.0.0", port=8000)

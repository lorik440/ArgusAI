"""Entry point for local development (outside Docker).
In Docker, the Dockerfile CMD runs: uvicorn src.api:app directly.
"""
import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "src.api:app",
        host="0.0.0.0",
        port=8001,
        reload=False,
    )

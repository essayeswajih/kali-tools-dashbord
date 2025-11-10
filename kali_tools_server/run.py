#!/usr/bin/env python3

# Entry point to run the Kali Linux Tools API Server.

import argparse
import uvicorn
from app.config import API_PORT, DEBUG_MODE
from app.logger import logger
from app.main import app

def parse_args():
    """Parse command line arguments."""
    parser = argparse.ArgumentParser(description="Run the Kali Linux API Server")
    parser.add_argument("--debug", action="store_true", help="Enable debug mode")
    parser.add_argument("--port", type=int, default=API_PORT, help=f"Port for the API server (default: {API_PORT})")
    return parser.parse_args()

if __name__ == "__main__":
    args = parse_args()
    
    if args.debug:
        import os
        os.environ["DEBUG_MODE"] = "1"
        logger.setLevel("DEBUG")
    
    port = args.port if args.port != API_PORT else API_PORT
    
    logger.info(f"Starting Kali Linux Tools API Server on port {port}")
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="debug" if args.debug else "info")
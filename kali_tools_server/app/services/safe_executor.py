# app/services/safe_executor.py
import asyncio
import subprocess
import traceback
from typing import Dict, Any, List
from app.config import COMMAND_TIMEOUT
from app.logger import logger

async def run_argv(argv: List[str], timeout: int = COMMAND_TIMEOUT) -> Dict[str, Any]:
    """
    Execute a command given as argv list (no shell). Returns structured result.
    """
    stdout, stderr = "", ""
    try:
        logger.info(f"Running argv: {argv}")
        # Run subprocess.run in a thread to avoid blocking the event loop
        proc = await asyncio.to_thread(
            subprocess.run,
            argv,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=timeout,
            shell=False
        )
        stdout = proc.stdout
        stderr = proc.stderr
        return {
            "stdout": stdout,
            "stderr": stderr,
            "return_code": proc.returncode,
            "success": proc.returncode == 0,
            "timed_out": False,
            "partial_results": False
        }
    except subprocess.TimeoutExpired as te:
        logger.warning(f"Command timed out: {argv}")
        return {
            "stdout": getattr(te, "output", "") or "",
            "stderr": getattr(te, "stderr", "") or f"Timed out after {timeout}s",
            "return_code": -1,
            "success": False,
            "timed_out": True,
            "partial_results": bool(getattr(te, "output", ""))
        }
    except Exception as e:
        logger.error(f"Error running argv: {e}")
        logger.error(traceback.format_exc())
        return {
            "stdout": stdout,
            "stderr": f"Executor error: {str(e)}\n{stderr}",
            "return_code": -1,
            "success": False,
            "timed_out": False,
            "partial_results": bool(stdout or stderr)
        }

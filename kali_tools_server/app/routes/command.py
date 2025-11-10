import shlex
import traceback
from fastapi import APIRouter, Depends, HTTPException
from starlette.status import HTTP_400_BAD_REQUEST, HTTP_500_INTERNAL_SERVER_ERROR
from app.database import get_db
from app.models.command import CommandCreate, CommandRequest
from app.models.db import Tools
from app.models.tools import CommandArgs
from app.services.executor import execute_command
from app.services.safe_executor import run_argv
from app.logger import logger

router = APIRouter(prefix="/api/command", tags=["command"])

def is_safe_token(token: str) -> bool:
    """Rudimentary filter for dangerous shell metacharacters."""
    if not token:
        return True
    # reject tokens containing shell metacharacters
    forbidden = ["|", "&", ";", ">", "<", "`", "$(", "${", "||", "&&"]
    return not any(c in token for c in forbidden)

@router.post("")
async def generic_command(request: CommandArgs, db = Depends(get_db)):
    try:
        if not request.args0:
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Command name required")
        
        # Build whitelist from DB Tools table names (or you can hardcode)
        allowed_tools = {t.name for t in db.query(Tools).all()}
        base_cmd = request.args0.strip()

        if base_cmd not in allowed_tools:
            logger.warning(f"Attempted use of disallowed command: {base_cmd}")
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Command not allowed")

        # Build argv list: only include non-empty args and ensure tokens are safe
        raw_args = [request.args1, request.args2, request.args3, request.args4,
                    request.args5, request.args6, request.args7]
        argv = [base_cmd]
        for a in raw_args:
            if not a:
                continue
            if not is_safe_token(a):
                logger.warning(f"Rejected unsafe token: {a}")
                raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Unsafe argument detected")
            # Note: do NOT pass the whole string through the shell; split sensible multi-part args
            # Use shlex.split to respect quoted arguments if user supplied them
            parts = shlex.split(a)
            argv.extend(parts)

        result = await run_argv(argv)  # synchronous function; that's OK in FastAPI if fast
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in generic_command: {e}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=HTTP_500_INTERNAL_SERVER_ERROR, detail="Server error")

@router.post("/add")
async def add_command(request: CommandCreate, db = Depends(get_db)):
    """Add a new command/tool to the database."""
    try:
        if not request.name:
            logger.warning("Add command endpoint called without name")
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Command name is required")
        
        # Check if the tool already exists
        existing_tool = db.query(Tools).filter(Tools.name == request.name).first()
        if existing_tool:
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Command already exists")
        
        # Create SQLAlchemy model instance
        new_tool = Tools(name=request.name, command_template=request.command_template or "")
        db.add(new_tool)
        db.commit()
        db.refresh(new_tool) 
        
        logger.info(f"Added new command: {request.name}")
        return {"message": "Command added successfully", "tool_id": new_tool.id}
    
    except HTTPException:
        raise  # re-raise known HTTP errors
    except Exception as e:
        logger.error(f"Error in add_command endpoint: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Server error: {str(e)}")
    
@router.delete("/delete/{tool_id}")
async def delete_command(tool_id: int, db = Depends(get_db)):
    """Delete a command/tool from the database by its ID."""
    try:
        tool = db.query(Tools).filter(Tools.id == tool_id).first()
        if not tool:
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Command not found")
        
        db.delete(tool)
        db.commit()
        
        logger.info(f"Deleted command with ID: {tool_id}")
        return {"message": "Command deleted successfully"}
    
    except HTTPException:
        raise  # re-raise known HTTP errors
    except Exception as e:
        logger.error(f"Error in delete_command endpoint: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Server error: {str(e)}")
import traceback
from fastapi import APIRouter, HTTPException, Depends
from starlette.status import HTTP_400_BAD_REQUEST, HTTP_500_INTERNAL_SERVER_ERROR
from app.models.tools import CommandArgs as Request
from app.services.executor import execute_command
from app.logger import logger
from app.database import get_db
from app.models.db import Tools
from sqlalchemy.ext.asyncio import AsyncSession
import os
import re

router = APIRouter(prefix="/api/tools", tags=["tools"])

@router.get("/list")
async def list_tools(db: AsyncSession = Depends(get_db)):
    """Retrieve the list of available tools from the database."""
    try:
        tools = db.query(Tools).all()
        return [{
            "id": tool.id,
            "name": tool.name,
            "command_template": tool.command_template
        } for tool in tools]
    except Exception as e:
        logger.error(f"Error retrieving tools: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Server error: {str(e)}")

@router.post("/execute")
async def execute_tool(request: Request, db: AsyncSession = Depends(get_db)):
    """Execute a tool with the provided arguments."""
    try:
        if not request.args0:
            logger.warning("Execute endpoint called without tool name (args0)")
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Tool name (args0) is required")
        
        # Query the database for the tool
        result = await db.execute(Tools.__table__.select().where(Tools.name == request.args0))
        tool = result.first()
        if not tool:
            logger.warning(f"Tool not found: {request.args0}")
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail=f"Tool not found: {request.args0}")
        
        # Special handling for metasploit due to its resource file
        if request.args0 == "metasploit":
            if not request.args1:  # module
                logger.warning("Metasploit called without module parameter")
                raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Module parameter (args1) is required")
            
            # Parse options from args2 as a key=value string
            options = {}
            if request.args2:
                try:
                    for opt in request.args2.split(","):
                        key, value = opt.split("=")
                        options[key.strip()] = value.strip()
                except ValueError:
                    logger.warning("Invalid metasploit options format in args2")
                    raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail="Invalid options format in args2, expected 'key=value,key=value'")
            
            resource_content = f"use {request.args1}\n"
            for key, value in options.items():
                resource_content += f"set {key} {value}\n"
            resource_content += "exploit\n"
            
            resource_file = "/tmp/mcp_msf_resource.rc"
            with open(resource_file, "w") as f:
                f.write(resource_content)
            
            command = tool.command_template
            result = await execute_command(command)
            
            try:
                os.remove(resource_file)
            except Exception as e:
                logger.warning(f"Error removing temporary resource file: {str(e)}")
            
            return result
        
        # Extract required arguments from the template
        required_args = set(re.findall(r'\{args\d+\}', tool.command_template))
        args = {
            "args1": request.args1,
            "args2": request.args2,
            "args3": request.args3,
            "args4": request.args4,
            "args5": request.args5,
            "args6": request.args6,
            "args7": request.args7
        }
        
        # Check for missing required arguments
        missing_args = [arg for arg in required_args if not args.get(arg[1:-1])]
        if missing_args:
            logger.warning(f"Missing required arguments for tool {request.args0}: {missing_args}")
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail=f"Missing required arguments for tool {request.args0}: {', '.join(missing_args)}")
        
        # Format the command using the template
        command = tool.command_template
        try:
            command = command.format(**{k: v for k, v in args.items() if v})
        except KeyError as e:
            logger.warning(f"Invalid arguments for tool {request.args0}: missing {str(e)}")
            raise HTTPException(status_code=HTTP_400_BAD_REQUEST, detail=f"Invalid or missing arguments for tool {request.args0}: {str(e)}")
        
        result = await execute_command(command)
        return result
    
    except Exception as e:
        logger.error(f"Error in execute endpoint: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Server error: {str(e)}")
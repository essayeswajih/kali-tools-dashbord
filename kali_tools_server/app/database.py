from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.db import Base, Tools
from app.logger import logger
import os

# Use environment variable for database URL
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://kali_api_user:secure_password@localhost/kali_tools_db")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    """Initialize the database and populate the Tools table."""
    try:
        Base.metadata.create_all(bind=engine)
        
        # Pre-populate tools
        with SessionLocal() as db:
            existing_tools = db.query(Tools).all()
            existing_tool_names = {tool.name for tool in existing_tools}
            
            tool_definitions = [
                {"name": "nmap", "command_template": "nmap {args1} -p {args2} {args3} {args4}"},
                {"name": "gobuster", "command_template": "gobuster {args1} -u {args2} -w {args3} {args4}"},
                {"name": "dirb", "command_template": "dirb {args1} {args2} {args3}"},
                {"name": "nikto", "command_template": "nikto -h {args1} {args2}"},
                {"name": "sqlmap", "command_template": "sqlmap -u {args1} --batch --data=\"{args2}\" {args3}"},
                {"name": "metasploit", "command_template": "msfconsole -q -r /tmp/mcp_msf_resource.rc"},
                {"name": "hydra", "command_template": "hydra -t 4 -l {args1} -L {args2} -p {args3} -P {args4} {args5} {args6} {args7}"},
                {"name": "john", "command_template": "john --format={args1} --wordlist={args2} {args3} {args4}"},
                {"name": "wpscan", "command_template": "wpscan --url {args1} {args2}"},
                {"name": "enum4linux", "command_template": "enum4linux {args1} {args2}"},
            ]
            
            for tool_def in tool_definitions:
                if tool_def["name"] not in existing_tool_names:
                    tool = Tools(name=tool_def["name"], command_template=tool_def["command_template"])
                    db.add(tool)
            
            db.commit()
            logger.info("Database initialized and tools populated successfully")
    except Exception as e:
        logger.error(f"Error initializing database: {str(e)}")
        raise

def get_db():
    """Provide a database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

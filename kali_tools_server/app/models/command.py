from pydantic import BaseModel

class CommandRequest(BaseModel):
    command: str

class CommandCreate(BaseModel):
    name: str
    command_template: str = None
    
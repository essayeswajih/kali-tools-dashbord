# app/models/tools.py
from pydantic import BaseModel

class CommandArgs(BaseModel):
    args0: str
    args1: str = ""
    args2: str = ""
    args3: str = ""
    args4: str = ""
    args5: str = ""
    args6: str = ""
    args7: str = ""

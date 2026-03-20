from typing import Optional, List
from pydantic import BaseModel

class AnalyzeRequest(BaseModel):
    text: str

class ExtractedEntity(BaseModel):
    label: str
    value: str
    confidence: float

class AnalyzeResponse(BaseModel):
    entities: List[ExtractedEntity]
    summary: Optional[str] = None

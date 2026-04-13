from __future__ import annotations

from typing import List
from pydantic import BaseModel


class TextRequest(BaseModel):
    text: str


class DictionaryWord(BaseModel):
    word: str


class ErrorItem(BaseModel):
    id: int
    word: str
    type: str
    line: int
    char_start: int
    char_end: int
    message: str
    suggestions: List[str]


class CheckResponse(BaseModel):
    total_errors: int
    spelling_errors: int
    grammar_errors: int
    errors: List[ErrorItem]
    corrected_text: str

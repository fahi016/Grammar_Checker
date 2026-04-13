from __future__ import annotations

from pathlib import Path
from typing import Any

from fastapi import APIRouter, File, HTTPException, UploadFile
from models.schemas import CheckResponse, DictionaryWord, TextRequest
from pipeline.annotator import annotate
from pipeline.grammar_checker import check_grammar
from pipeline.lexer import tokenize_text
from pipeline.parser import build_token_stream
from pipeline.spell_checker import check_spelling
from file_parser.docx_parser import parse_docx_file
from file_parser.pdf_parser import parse_pdf_file
from file_parser.txt_parser import parse_txt_file
from db.dictionary import custom_dictionary

router = APIRouter()

SUPPORTED_EXTENSIONS = {".txt", ".docx", ".pdf"}


def run_pipeline(text: str) -> dict[str, Any]:
    tokens = tokenize_text(text)
    parsed_tokens = build_token_stream(tokens)
    spelling_errors = check_spelling(parsed_tokens)
    grammar_errors = check_grammar(text)
    return annotate(text, spelling_errors, grammar_errors)


@router.post("/check/text", response_model=CheckResponse)
async def check_text(payload: TextRequest) -> dict[str, Any]:
    content = payload.text or ""
    return run_pipeline(content)


@router.post("/check/file", response_model=CheckResponse)
async def check_file(file: UploadFile = File(...)) -> dict[str, Any]:
    extension = Path(file.filename or "").suffix.lower()
    if extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(status_code=422, detail="Unsupported file type")

    if extension == ".txt":
        text = await parse_txt_file(file)
    elif extension == ".docx":
        text = await parse_docx_file(file)
    else:
        text = await parse_pdf_file(file)

    return run_pipeline(text)


@router.get("/dictionary")
def get_dictionary() -> list[str]:
    return custom_dictionary.get_custom_words()


@router.post("/dictionary", response_model=DictionaryWord)
def add_dictionary_word(payload: DictionaryWord) -> DictionaryWord:
    if not payload.word.strip():
        raise HTTPException(status_code=422, detail="Word cannot be empty")
    if not custom_dictionary.add_custom_word(payload.word):
        raise HTTPException(status_code=422, detail="Could not add word")
    return payload


@router.delete("/dictionary/{word}")
def delete_dictionary_word(word: str) -> dict[str, str]:
    if not custom_dictionary.remove_custom_word(word):
        raise HTTPException(status_code=404, detail="Word not found")
    return {"detail": "Word removed"}

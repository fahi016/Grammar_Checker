from __future__ import annotations

from io import BytesIO
from fastapi import UploadFile
from pdfminer.high_level import extract_text


async def parse_pdf_file(file: UploadFile) -> str:
    content = await file.read()
    return extract_text(BytesIO(content))

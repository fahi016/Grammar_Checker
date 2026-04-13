from __future__ import annotations

from io import BytesIO
from fastapi import UploadFile
from docx import Document


async def parse_docx_file(file: UploadFile) -> str:
    content = await file.read()
    document = Document(BytesIO(content))
    paragraphs = [paragraph.text for paragraph in document.paragraphs]
    return "\n".join(paragraphs)

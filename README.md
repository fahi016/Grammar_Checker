# English Spelling & Grammar Checker

A compiler-inspired web application for English text validation with a rich editor, file upload support, spelling and grammar analysis, inline fixes, and a structured report.

## Features
- Monaco editor text input and file upload support for `.txt`, `.docx`, `.pdf`
- Compiler-style processing pipeline: Lexer → Parser → Spell Check → Grammar Check → Annotator
- Inline error highlights and clickable suggestions
- Custom dictionary storage via SQLite
- Responsive Tailwind UI with dark mode

## Backend
### Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -c "import nltk; nltk.download('punkt')"
uvicorn main:app --reload --port 8000
```

### API Endpoints
- `POST /check/text` — body: `{ "text": "string" }`
- `POST /check/file` — body: multipart form file upload
- `GET /dictionary` — list custom words
- `POST /dictionary` — add custom word
- `DELETE /dictionary/{word}` — remove custom word

FastAPI auto-generated docs: `http://localhost:8000/docs`

## Frontend
### Setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` after the dev server starts.

## Notes
- The frontend proxies `/api` to `http://localhost:8000` during development.
- The backend uses a SQLite file for custom dictionary management.
- Ensure `python-docx`, `pdfminer.six`, and `language_tool_python` are installed for full document parsing support.

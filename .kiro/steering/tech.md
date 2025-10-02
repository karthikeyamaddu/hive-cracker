---
inclusion: always
---

# Technology Stack & Development Guidelines

## Core Technologies
- **Python 3.x** - Main programming language (use modern Python features)
- **Google Gemini AI** - Problem analysis and categorization with structured prompts
- **DuckDuckGo Search** - Free search API (no authentication required)
- **Smart Interviews (Hive) API** - Source platform requiring authentication token

## Required Dependencies
```python
# Core libraries - always import these when needed
import requests          # HTTP client with timeout handling
from pathlib import Path # File operations (never use os.path)
import json             # Standard JSON (use ujson for performance)
from tenacity import retry, stop_after_attempt, wait_exponential
import time             # Rate limiting between API calls
```

## Environment Configuration Rules
- All API keys MUST be in `.env` file, never hardcoded
- Required environment variables:
  - `GEMINI_API_KEY` - Google Gemini API key
  - `GEMINI_MODEL` - Model identifier (default: gemini-2.0-flash-exp)
  - `HIVE_AUTH_TOKEN` - Smart Interviews authentication token
- Use `python-dotenv` to load environment variables
- Validate required environment variables at startup

## API Integration Patterns
- **Retry Logic**: Use `@retry` decorator with exponential backoff for all external APIs
- **Timeouts**: Set 30-60 second timeouts for all HTTP requests
- **Rate Limiting**: Add `time.sleep(1-2)` between consecutive API calls
- **Error Handling**: Log errors but continue processing (graceful degradation)
- **Response Validation**: Always check HTTP status codes and response structure

## File System Conventions
- Use `pathlib.Path` for all file operations
- UTF-8 encoding for all text files
- JSON files: 2-space indentation, `ensure_ascii=False`
- Create directories with `Path.mkdir(parents=True, exist_ok=True)`
- Use `utils.slugify()` for filesystem-safe names

## Development Commands
- **Main workflow**: `python main.py`
- **Token validation**: `python verify_hive_token.py`
- **Component testing**: `python hive_fetch.py` or `python search_duckduckgo.py`
- **Virtual environment**: `venv\Scripts\activate` (Windows)
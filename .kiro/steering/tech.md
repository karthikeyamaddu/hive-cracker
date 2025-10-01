# Technology Stack

## Core Technologies
- **Python 3.x** - Main programming language
- **Google Gemini AI** - Problem analysis and categorization
- **DuckDuckGo Search** - Free alternative to Bing Search API
- **Smart Interviews (Hive) API** - Source platform for programming problems

## Key Libraries
- `requests` - HTTP client for API calls
- `beautifulsoup4` - HTML parsing (legacy support)
- `python-dotenv` - Environment variable management
- `tenacity` - Retry logic with exponential backoff
- `duckduckgo-search` - Search functionality
- `pathlib` - Modern file path handling
- `ujson` - Fast JSON processing
- `rapidfuzz` - String matching utilities

## Environment Setup
1. Install dependencies: `pip install -r requirements.txt`
2. Configure `.env` file with required API keys:
   - `GEMINI_API_KEY` - Google Gemini API key
   - `GEMINI_MODEL` - Model identifier (default: gemini-2.0-flash)
   - `HIVE_AUTH_TOKEN` - Smart Interviews authentication token

## Common Commands
- **Run main analysis**: `python main.py`
- **Verify Hive token**: `python verify_hive_token.py`
- **Test individual components**: `python hive_fetch.py` or `python search_duckduckgo.py`
- **Install dependencies**: `pip install -r requirements.txt`
- **Activate virtual environment**: `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Unix)

## Build System
- No complex build system required
- Uses standard Python package management
- Virtual environment recommended for isolation
- All outputs saved to `output/` directory
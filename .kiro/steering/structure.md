# Project Structure

## Root Directory Layout
```
├── .env                     # Environment variables (API keys, tokens)
├── .kiro/                   # Kiro AI assistant configuration
├── main.py                  # Main orchestration script
├── requirements.txt         # Python dependencies
├── output/                  # Generated analysis results
├── venv/                    # Python virtual environment
└── __pycache__/            # Python bytecode cache
```

## Core Modules
- **`main.py`** - Main orchestration logic, coordinates all components
- **`hive_fetch.py`** - Smart Interviews API client and problem fetching
- **`gemini_client.py`** - Google Gemini AI integration with retry logic
- **`search_duckduckgo.py`** - DuckDuckGo search wrapper (Bing API alternative)
- **`utils.py`** - Shared utilities (file operations, slugification, retry helpers)
- **`verify_hive_token.py`** - Token validation utility

## Output Structure
Each analyzed problem creates a numbered folder in `output/`:
```
output/
├── 0001_problem-title-slug/
│   ├── problem.txt          # Raw problem text
│   ├── meta.json           # Gemini analysis + metadata
│   ├── raw_search_results.json  # All search results
│   └── matches.txt         # Scored and ranked matches
```

## Code Organization Patterns
- **Separation of concerns**: Each module handles one specific responsibility
- **Environment-based configuration**: All secrets in `.env` file
- **Retry logic**: Network calls use `@retry` decorator with exponential backoff
- **Error handling**: Graceful degradation with fallback responses
- **File naming**: Use `slugify()` for consistent, filesystem-safe names
- **JSON structure**: Consistent metadata format across all outputs

## Key Conventions
- Use `pathlib.Path` for all file operations
- All text files saved with UTF-8 encoding
- JSON files use 2-space indentation with `ensure_ascii=False`
- Network timeouts set to 30-60 seconds
- Rate limiting with `time.sleep()` between API calls
- Problem folders numbered with 4-digit zero-padding (0001, 0002, etc.)
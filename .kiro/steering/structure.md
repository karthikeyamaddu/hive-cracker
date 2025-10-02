---
inclusion: always
---

# Project Architecture & Code Patterns

## Module Architecture
- **`main.py`** - Entry point: orchestrates fetch → analyze → search → score workflow
- **`hive_fetch.py`** - Hive API client with authentication and problem retrieval
- **`gemini_client.py`** - Gemini AI integration with structured prompts and retry logic
- **`search_duckduckgo.py`** - Multi-platform search using DuckDuckGo API
- **`utils.py`** - Shared utilities: file I/O, slugification, retry decorators
- **`verify_hive_token.py`** - Token validation utility

## Mandatory Output Structure
Each problem creates a numbered folder in `output/` with EXACTLY this structure:
```
output/NNNN_problem-slug/
├── problem.txt              # Original problem statement (UTF-8)
├── meta.json               # Gemini analysis + search metadata
├── raw_search_results.json # Complete search results from all platforms
└── matches.txt             # Ranked similarity matches with scores
```

## Critical Code Patterns
- **File Operations**: ALWAYS use `pathlib.Path`, never string concatenation
- **Error Handling**: Graceful degradation - return partial results, never crash
- **Network Calls**: MUST use `@retry` decorator with exponential backoff
- **JSON Files**: 2-space indentation, `ensure_ascii=False` for Unicode
- **Naming**: Use `utils.slugify()` for all filesystem-safe names
- **Rate Limiting**: Add `time.sleep(1-2)` between API calls

## Architecture Rules
- **File-Based Storage**: No database - all data in structured files under `output/`
- **Stateless Design**: Each problem processed independently
- **Sequential Processing**: One problem at a time to respect API rate limits
- **Environment Security**: All secrets in `.env`, validate at startup
- **Folder Numbering**: 4-digit zero-padded sequential: `0001`, `0002`, `0003`

## Error Recovery Patterns
- Continue processing remaining problems if one fails
- Save partial results before attempting risky operations
- Log all errors with context but don't stop execution
- Provide meaningful error messages for debugging
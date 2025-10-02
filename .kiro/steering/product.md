---
inclusion: always
---

# Product Requirements & Business Logic

## Core Product Flow
This tool analyzes competitive programming problems and finds similar problems across platforms:
1. **Fetch** - Retrieve problems from Smart Interviews (Hive) via authenticated API
2. **Analyze** - Use Gemini AI to categorize, tag, and assess difficulty with structured prompts
3. **Search** - Query 5 platforms (LeetCode, CodeChef, GeeksforGeeks, HackerRank, YouTube) via DuckDuckGo
4. **Score** - Rank matches using fuzzy string matching and content similarity
5. **Output** - Generate structured results in numbered folders with consistent metadata

## Business Rules

### Problem Processing Requirements
- Each problem MUST get a unique 4-digit numbered folder (`0001`, `0002`, etc.)
- Problem titles MUST be slugified for filesystem compatibility using `utils.slugify()`
- ALL outputs MUST include both raw data and processed analysis for traceability
- Maintain complete audit trail from source problem to final ranked matches

### AI Integration Standards
- Gemini AI MUST provide structured analysis with consistent JSON schema
- ALWAYS include fallback responses for API failures (never return empty results)
- Generate 3-5 diverse search queries per problem for comprehensive coverage
- Include confidence scores and reasoning for all AI-generated content

### Search Platform Strategy
- Target exactly 5 platforms: LeetCode, CodeChef, GeeksforGeeks, HackerRank, YouTube
- Use DuckDuckGo search with platform-specific site filters (`site:leetcode.com`)
- Score matches using fuzzy string matching (rapidfuzz library)
- Prioritize exact algorithm/data structure matches over general topic similarity
- Return top 10 matches per platform, ranked by relevance score

### Data Quality Standards
- Save ALL intermediate results for debugging and analysis
- Use consistent JSON schema across all metadata files
- Include confidence scores (0.0-1.0) for all similarity matches
- Maintain UTF-8 encoding for international character support
- Never lose processed data - save incrementally, not at the end

### Failure Handling Requirements
- Graceful degradation: partial results are better than complete failure
- Continue processing remaining problems if one fails
- Log all API errors with context but don't stop execution
- Provide actionable error messages for user troubleshooting
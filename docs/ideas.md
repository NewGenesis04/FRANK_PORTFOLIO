# Portfolio Ideas & Feature Notes (`frankfelix.cv`)

## Agentic Era / GEO Features
- **`/llms.txt` & `/llms-full.txt`**: Machine-readable, clean Markdown profile of Frank-Felix Felix (experience, 9x cloud certifications, projects, talks, contact) served directly at `frankfelix.cv/llms.txt` for LLM crawlers, recruiters using AI agents, and GEO (Generative Engine Optimization).
- **Download / Copy-for-Agents Component**: A crisp icon/button/popover (e.g., in the header, hero, or footer) allowing visitors—human or agent—to:
  - Copy Frank's structured Markdown bio/CV to clipboard (`Copy for LLM`)
  - View/download `llms.txt`
  - Download structured JSON / Resume
- **Structured Data (GEO / SEO)**: Rich `JSON-LD` (`Person`, `Occupation`, `EducationalOccupationalCredential`, `SameAs` links) generated from the same single-source-of-truth data file so `llms.txt`, the UI, and search/LLM schemas never drift out of sync.

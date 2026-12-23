# Customer Conversations

## Conversation 1 — Founder, Kenroz Private Limited (Building Kero API)
- **Participant:** Founder & CEO, Kenroz Private Limited (initials: K.P.)
- **Role & Stage:** Founder | Pre-beta stage SaaS (AI-assisted API design, testing, and code generation)
- **Approximate Monthly LLM Spend:** Minimal pre-beta spend (keeping hosted Groq inference costs low alongside local Ollama; exact dollar amount undisclosed)
- **Direct Quotes:**
  1. *"At this point, we're keeping infrastructure and LLM costs under control rather than spending heavily before we need to scale. The idea is to build smart, stay lean, and spend where it actually adds value."*
  2. *"I don't believe one model needs to do everything. It's about finding the right model for the right job."*
  3. *"Cost optimisation is something we consider right from the architecture stage. We use smaller models wherever they can deliver the required results, and look at prompt caching to avoid repeatedly processing the same context."*
  4. *"Ultimately, I would rather spend on a powerful model where it genuinely makes a difference and save costs everywhere else."*
- **Most Surprising Thing Said:** Even at pre-beta stage, this founder was already splitting five distinct tasks (chat, API spec understanding, structured extraction, SQL generation, and code generation) across local Qwen/Gemma and hosted Groq rather than defaulting to a single flagship API.
- **What It Changed in the Product:** Reinforced making **multi-line workloads** (multiple tasks per app) and **per-task routing rationale** front-and-center in BurnCheck rather than assuming a single model per company, and validated including hosted open-weight tiers alongside frontier APIs.

## Conversation 2 — Software Developer (OpenCode + Local/Cloud Hybrid Workflow)
- **Participant:** Developer using OpenCode CLI (contacted via dev outreach)
- **Role & Stage:** Individual Developer / Builder | Side projects & coding workflows
- **Approximate Monthly LLM Spend:** Low variable API spend on Gemini AI (exact monthly total not shared; offset via local models)
- **Direct Quotes:**
  1. *"Yes, I am using OpenCode."*
  2. *"I'm using an Ollama model for small changes and for big implementations."*
  3. *"I have added some set rules in a `.md` file to reduce token usage for Gemini AI."*
- **Most Surprising Thing Said:** Rather than configuring automated API prompt caching or batch endpoints, this developer manually wrote a `.md` instruction file to shrink context sent to Gemini AI and manually switched to local Ollama for small edits.
- **What It Changed in the Product:** Highlighted that developers already intuitively separate "small routine changes" from "hard implementations"—so in `ResultsView` and `LeverChart`, I made the **Complexity Routing split rationale** explicit (e.g., 40% simple edits vs. 60% complex reasoning for code generation) instead of hiding routing behind a single opaque discount number.

## Conversation 3 — [Pending 3rd Real Interview Before Final Dec 24 Commit]
*(Reach out to 1 more developer/friend paying for OpenAI/Anthropic/Gemini APIs today or tomorrow morning before your final `2026-12-24` commit so all 3 real conversations are complete—never fabricate!)*
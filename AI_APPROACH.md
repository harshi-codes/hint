# AI Grounding & Analysis Approach

This document describes the design, prompt engineering guidelines, output schemas, and grounding mechanisms implemented for the AI Meeting Analysis service.

## 1. Grounding & Citations Architecture

A major challenge in AI-based summarization is "hallucination"—creating decisions, tasks, or action items that were never actually discussed in the meeting.

To address this, we implement three layers of constraints:
1. **Context Limitation**: The prompt exposes *only* the specific meeting metadata (title, participants, date) and the indexed transcript segments. The LLM is explicitly instructed to refuse to analyze details not present in the input.
2. **Structured Citation Format**: Every node in the generated JSON must contain a `citations` array with the exact `timestamp` format `MM:SS` mapping back to the transcript segment.
3. **Zod Validation**: The response is parsed and validated using TypeScript and Zod. If the LLM generates a timestamp that is not present in the original segments, or formats a field incorrectly, the system returns a validation error or throws an exception.

## 2. LLM Integration Details

We support two major LLM providers:
1. **Google Gemini (Default)**: Uses the official `@google/genai` SDK and targets the `gemini-2.5-flash` model. We leverage Gemini's native **Structured Outputs** (`responseSchema` configuration), which guarantees the JSON matches the schema.
2. **OpenAI**: Uses the `openai` SDK and targets `gpt-4o-mini` with JSON Mode enabled, and uses Zod to parse and validate the returned object structure.

### Prompt System Instruction
```
You are a Meeting Intelligence AI assistant. Analyze the meeting transcript provided below and extract:
1. Summary: A concise summary of what was discussed.
2. Decisions: Key decisions made during the meeting.
3. Action Items: Explicit action items, tasks, and follow-ups.
4. Follow-up Suggestions: Next steps or future ideas.

CRITICAL RULES:
- Everything must be grounded STRICTLY in the transcript text.
- Do NOT assume, hallucinate, or extrapolate. If not discussed, do not include.
- Every extracted decision, action item, summary, and follow-up MUST contain a list of citations referencing the exact timestamps (e.g. "01:15", "00:45") in the transcript where that topic is discussed.
- For Action Items:
  - task: Description of the action required.
  - assignee: The specific name of the participant who agreed to do it.
  - dueDate: The exact deadline discussed (format YYYY-MM-DD). If no deadline was mentioned, use "2026-06-17" (exactly 7 days from today).
- Format your response as a valid JSON object matching the requested schema.
```

## 3. Zod & Structured JSON Schema

The expected payload must match the following TypeScript shape:
```typescript
interface AIAnalysisResult {
  summary: {
    text: string;
    citations: { timestamp: string }[];
  };
  decisions: {
    text: string;
    citations: { timestamp: string }[];
  }[];
  actionItems: {
    task: string;
    assignee: string;
    dueDate: string; // YYYY-MM-DD
    citations: { timestamp: string }[];
  }[];
  followUpSuggestions: {
    text: string;
    citations: { timestamp: string }[];
  }[];
}
```

## 4. Rule-Based Grounded Fallback

If no API keys are present (or if the remote APIs timeout), the service falls back to `generateMockAnalysis` in `src/services/ai-service.ts`.

Instead of producing random text, this local fallback is completely grounded in the input segments:
- **Decisions**: Extracted by scanning for action keywords (`agree`, `decided`, `confirm`, `propose`).
- **Action Items**: Extracted by scanning for task indicators (`todo`, `task`, `need to`, `will write`). Assignees are matched against the verified participant list. Due dates default to exactly 7 days from the current date.
- **Citations**: Assigned based on the exact segment timestamp where the keyword was detected.
- **Summary**: Synthesized by combining the title, main participant, and snippet of the first few lines of the actual transcript text.

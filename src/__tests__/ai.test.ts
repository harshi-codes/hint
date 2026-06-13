import { describe, it, expect, vi, beforeEach } from "vitest";
import { analyzeMeetingTranscript } from "../services/ai-service";

describe("AI Analysis Subsystem", () => {
  const mockSegments = [
    { timestamp: "00:15", speaker: "Alice", text: "Welcome Bob to the team. Let's decide on our database." },
    { timestamp: "00:30", speaker: "Bob", text: "I think we should choose PostgreSQL with Prisma." },
    { timestamp: "00:45", speaker: "Alice", text: "I agree. Bob, can you set up the Docker Compose file by tomorrow?" },
    { timestamp: "01:00", speaker: "Bob", text: "Sure, I will write the docker-compose file." }
  ];

  const participants = ["Alice", "Bob"];
  const title = "Setup and DB Architecture";
  const date = new Date("2026-06-10T10:00:00Z");

  beforeEach(() => {
    // Reset env vars before each test to guarantee local mock fallback
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "");
  });

  it("should fall back to grounded mock engine when keys are absent and structure output correctly", async () => {
    const analysis = await analyzeMeetingTranscript(title, participants, date, mockSegments, "test-trace-id");

    expect(analysis).toBeDefined();
    
    // Check Summary formatting
    expect(analysis.summary).toBeDefined();
    expect(analysis.summary.text).toContain(title);
    expect(analysis.summary.citations.length).toBeGreaterThan(0);
    expect(analysis.summary.citations[0].timestamp).toBeDefined();

    // Check Decisions (grounded in 'agree'/'choose')
    expect(analysis.decisions.length).toBeGreaterThan(0);
    const postgresDecision = analysis.decisions.find(d => d.text.toLowerCase().includes("postgres") || d.text.toLowerCase().includes("db"));
    expect(postgresDecision).toBeDefined();
    expect(postgresDecision?.citations[0].timestamp).toBeDefined();

    // Check Action Items (grounded in 'docker-compose')
    expect(analysis.actionItems.length).toBeGreaterThan(0);
    const dockerAction = analysis.actionItems.find(a => a.task.toLowerCase().includes("docker"));
    expect(dockerAction).toBeDefined();
    expect(dockerAction?.assignee).toBe("Bob"); // assigned to Bob based on text context
    expect(dockerAction?.citations[0].timestamp).toBe("01:00"); // timestamp where Bob agrees to do the task
  });

  it("should have correct ISO format date or default due date for action items", async () => {
    const analysis = await analyzeMeetingTranscript(title, participants, date, mockSegments, "test-trace-id");
    
    for (const item of analysis.actionItems) {
      expect(item.dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/); // YYYY-MM-DD format
      const parsedDate = Date.parse(item.dueDate);
      expect(isNaN(parsedDate)).toBe(false);
    }
  });

  it("should ensure all citations exist within the provided segments", async () => {
    const analysis = await analyzeMeetingTranscript(title, participants, date, mockSegments, "test-trace-id");
    
    const validTimestamps = mockSegments.map(s => s.timestamp);

    // Verify decisions citations
    for (const dec of analysis.decisions) {
      for (const cit of dec.citations) {
        expect(validTimestamps).toContain(cit.timestamp);
      }
    }

    // Verify action items citations
    for (const ai of analysis.actionItems) {
      for (const cit of ai.citations) {
        expect(validTimestamps).toContain(cit.timestamp);
      }
    }
  });
});

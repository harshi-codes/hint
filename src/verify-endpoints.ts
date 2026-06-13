import { runOverdueReminderJob } from "./services/cron-scheduler";

const BASE_URL = "http://localhost:3000";

async function runVerification() {
  console.log("==================================================");
  console.log("STARTING END-TO-END RUNTIME VERIFICATION");
  console.log("==================================================\n");

  const email = `test_${Math.floor(Math.random() * 100000)}@example.com`;
  const password = "password123";
  let token = "";
  let userId = "";
  let meetingId = "";
  let actionItemId = "";

  // Helper for requests
  async function apiCall(endpoint: string, options: any = {}) {
    const url = `${BASE_URL}${endpoint}`;
    if (token) {
      options.headers = {
        ...options.headers,
        "Authorization": `Bearer ${token}`,
      };
    }
    options.headers = {
      ...options.headers,
      "Content-Type": "application/json",
    };

    console.log(`[REQUEST] ${options.method || "GET"} ${endpoint}`);
    const res = await fetch(url, options);
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch (e) {
      // Not JSON
    }

    console.log(`[RESPONSE] Status: ${res.status}`);
    if (res.headers.get("x-trace-id")) {
      console.log(`[RESPONSE] Trace ID: ${res.headers.get("x-trace-id")}`);
    }
    if (json) {
      // Print first 300 characters of JSON
      const formatted = JSON.stringify(json);
      console.log(`[RESPONSE] Data: ${formatted.substring(0, 300)}${formatted.length > 300 ? "..." : ""}`);
    } else {
      console.log(`[RESPONSE] Raw (truncated): ${text.substring(0, 150)}`);
    }
    console.log("--------------------------------------------------");
    return { status: res.status, json, text };
  }

  try {
    // 1. Health check
    console.log("1. Testing Health Endpoint...");
    const health = await apiCall("/health");
    if (health.status !== 200) throw new Error("Health check failed");

    // 2. Swagger Docs
    console.log("\n2. Testing Swagger Docs Endpoint...");
    const docs = await apiCall("/api/docs");
    if (docs.status !== 200 || !docs.text.includes("SwaggerUIBundle")) {
      throw new Error("Swagger docs check failed");
    }

    // 3. Signup
    console.log("\n3. Testing Signup Endpoint...");
    const signup = await apiCall("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Engineer",
        email,
        password,
      }),
    });
    if (signup.status !== 201 || !signup.json.success) throw new Error("Signup failed");
    token = signup.json.data.token;
    userId = signup.json.data.user.id;

    // 4. Login
    console.log("\n4. Testing Login Endpoint...");
    const login = await apiCall("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (login.status !== 200 || !login.json.success) throw new Error("Login failed");

    // 5. Get Me (Protected)
    console.log("\n5. Testing GET /api/auth/me (Protected)...");
    const me = await apiCall("/api/auth/me");
    if (me.status !== 200 || me.json.data.user.email !== email) throw new Error("GET /api/auth/me failed");

    // 6. Create Meeting (Protected)
    console.log("\n6. Testing POST /api/meetings (Protected)...");
    const meeting = await apiCall("/api/meetings", {
      method: "POST",
      body: JSON.stringify({
        title: "Database Alignment Sync",
        participants: ["Alice", "Bob"],
        meetingDate: new Date().toISOString(),
        transcript: "Alice: Welcome Bob. Let's decide on the database.\nBob: I propose PostgreSQL.\nAlice: Perfect. Bob, can you write the release notes by tomorrow?",
        segments: [
          { timestamp: "00:15", speaker: "Alice", text: "Welcome Bob. Let's decide on the database." },
          { timestamp: "00:30", speaker: "Bob", text: "I propose PostgreSQL." },
          { timestamp: "00:45", speaker: "Alice", text: "Perfect. Bob, can you write the release notes by tomorrow?" },
          { timestamp: "01:00", speaker: "Bob", text: "Sure, I will write the release notes." },
        ],
      }),
    });
    if (meeting.status !== 201 || !meeting.json.success) throw new Error("Meeting creation failed");
    meetingId = meeting.json.data.id;

    // 7. Get Meetings List (Protected)
    console.log("\n7. Testing GET /api/meetings (Protected)...");
    const meetings = await apiCall("/api/meetings?page=1&limit=5");
    if (meetings.status !== 200 || meetings.json.data.meetings.length === 0) {
      throw new Error("GET /api/meetings failed");
    }

    // 8. Get Meeting By ID (Protected)
    console.log(`\n8. Testing GET /api/meetings/${meetingId} (Protected)...`);
    const meetingById = await apiCall(`/api/meetings/${meetingId}`);
    if (meetingById.status !== 200) throw new Error("GET meeting by ID failed");

    // 9. Run AI analysis (Protected)
    console.log(`\n9. Testing POST /api/meetings/${meetingId}/analyze (Protected)...`);
    const analysis = await apiCall(`/api/meetings/${meetingId}/analyze`, {
      method: "POST",
    });
    if (analysis.status !== 200 || !analysis.json.success) throw new Error("AI analysis failed");
    
    // Verify grounding citations and auto-saved action items are returned
    const actionItems = analysis.json.data.actionItems;
    if (actionItems.length === 0) throw new Error("AI analysis did not generate any action items");
    
    // Verify citation structure
    const firstAction = actionItems[0];
    actionItemId = firstAction.id;
    if (!firstAction.citations || firstAction.citations.length === 0) {
      throw new Error("AI analysis items are missing grounding citations");
    }
    console.log(`[VERIFIED] Extracted action item: "${firstAction.task}" with citation: ${JSON.stringify(firstAction.citations)}`);

    // 10. Update Action Item Status (Protected)
    console.log(`\n10. Testing PATCH /api/action-items/${actionItemId}/status (Protected)...`);
    const patchStatus = await apiCall(`/api/action-items/${actionItemId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "IN_PROGRESS" }),
    });
    if (patchStatus.status !== 200 || patchStatus.json.data.status !== "IN_PROGRESS") {
      throw new Error("PATCH /api/action-items/:id/status failed");
    }

    // 11. Create a simulated overdue action item (Protected)
    console.log("\n11. Creating a simulated overdue action item...");
    const overdueItem = await apiCall("/api/action-items", {
      method: "POST",
      body: JSON.stringify({
        meetingId,
        task: "Simulated overdue reminder task",
        assignee: "Alice",
        dueDate: "2026-05-01T12:00:00.000Z", // Past date
        status: "PENDING",
      }),
    });
    if (overdueItem.status !== 201) throw new Error("Overdue item seeding failed");

    // 12. Check Overdue items list (Protected)
    console.log("\n12. Testing GET /api/action-items/overdue (Protected)...");
    const overdueList = await apiCall("/api/action-items/overdue");
    if (overdueList.status !== 200 || overdueList.json.data.length === 0) {
      throw new Error("GET /api/action-items/overdue failed or empty");
    }
    const verifiedOverdue = overdueList.json.data.find((item: any) => item.task === "Simulated overdue reminder task");
    if (!verifiedOverdue) throw new Error("Seeded overdue task not found in overdue list");
    console.log(`[VERIFIED] Seeding overdue items was detected: "${verifiedOverdue.task}"`);

    // 13. Trigger Scheduled Reminder Job manually and verify history log
    console.log("\n13. Triggering Cron Overdue reminder workflow manually...");
    const cronResult = await runOverdueReminderJob("cron-verify-trace-id");
    console.log(`[CRON] Processed: ${cronResult.processedCount}, Success: ${cronResult.successCount}, Failed: ${cronResult.failedCount}`);
    if (cronResult.processedCount === 0) throw new Error("Cron job did not process the overdue task");

    // 14. GET Evaluation info
    console.log("\n14. Testing GET /api/evaluation...");
    const evaluation = await apiCall("/api/evaluation");
    if (evaluation.status !== 200) throw new Error("GET /api/evaluation failed");

    console.log("\n==================================================");
    console.log("SUCCESS: ALL ENDPOINTS FUNCTIONAL & ROUTE AUDIT PASSED");
    console.log("==================================================");
  } catch (error: any) {
    console.log("\n==================================================");
    console.error("FAILURE: Route audit encountered an error:");
    console.error(error.message || error);
    console.log("==================================================");
    process.exit(1);
  }
}

// Run verification if executed directly
if (require.main === module) {
  runVerification();
}

# Demo Playbook & Sample Payloads

Use these sample JSON payloads to test, call, or configure the API endpoints using tools like Postman, Bruno, curl, or frontend clients.

---

## 1. Authentication

### Signup Payload (`POST /api/auth/signup`)
```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "password": "securePassword123"
}
```

### Login Payload (`POST /api/auth/login`)
```json
{
  "email": "jane.doe@example.com",
  "password": "securePassword123"
}
```

---

## 2. Meeting Management

### Create Meeting Payload (`POST /api/meetings`)
```json
{
  "title": "Q3 Launch Planning Sync",
  "participants": ["Jane", "Alex", "Sam"],
  "meetingDate": "2026-06-10T10:00:00.000Z",
  "transcript": "Jane: Welcome everyone. Let's decide on the launch date. Sam: I propose October 1st. Alex: I agree, October 1st works. Jane: Perfect. Alex, can you prepare the release notes by September 15th? Alex: Yes, I will write the draft by September 15th. Sam: I will check with the marketing team.",
  "segments": [
    {
      "timestamp": "00:10",
      "speaker": "Jane",
      "text": "Welcome everyone. Let's decide on the launch date."
    },
    {
      "timestamp": "00:20",
      "speaker": "Sam",
      "text": "I propose October 1st."
    },
    {
      "timestamp": "00:30",
      "speaker": "Alex",
      "text": "I agree, October 1st works."
    },
    {
      "timestamp": "00:45",
      "speaker": "Jane",
      "text": "Perfect. Alex, can you prepare the release notes by September 15th?"
    },
    {
      "timestamp": "01:00",
      "speaker": "Alex",
      "text": "Yes, I will write the draft by September 15th."
    },
    {
      "timestamp": "01:15",
      "speaker": "Sam",
      "text": "I will check with the marketing team."
    }
  ]
}
```

---

## 3. AI Meeting Analysis

### Expected Response (`POST /api/meetings/:id/analyze`)
```json
{
  "traceId": "91a8ad6d-96e0-47b2-9a57-010e98059089",
  "success": true,
  "data": {
    "summary": {
      "text": "The team met to discuss \"Q3 Launch Planning Sync\". Jane led the initial discussion. The conversation covered: \"Welcome everyone. Let's decide on the launch date. I propose October 1st. I agree, October 1st works.\"",
      "citations": [
        { "timestamp": "00:10" },
        { "timestamp": "00:20" },
        { "timestamp": "00:30" }
      ]
    },
    "decisions": [
      {
        "text": "Confirmed decision: Sam mentioned: \"I propose October 1st.\"",
        "citations": [
          { "timestamp": "00:20" }
        ]
      },
      {
        "text": "Confirmed decision: Alex mentioned: \"I agree, October 1st works.\"",
        "citations": [
          { "timestamp": "00:30" }
        ]
      }
    ],
    "actionItems": [
      {
        "id": "a576dbf1-e129-4df8-8bc2-a1cd1f543ad0",
        "task": "Action: Yes, I will write the draft by September 15th.",
        "assignee": "Alex",
        "dueDate": "2026-09-15T00:00:00.000Z",
        "status": "PENDING",
        "citations": [
          { "timestamp": "01:00" }
        ]
      },
      {
        "id": "cb19df51-fb32-47d3-bf52-cd12f45512bc",
        "task": "Action: I will check with the marketing team.",
        "assignee": "Sam",
        "dueDate": "2026-06-17T00:00:00.000Z",
        "status": "PENDING",
        "citations": [
          { "timestamp": "01:15" }
        ]
      }
    ],
    "followUpSuggestions": [
      {
        "text": "Follow up: I will check with the marketing team.",
        "citations": [
          { "timestamp": "01:15" }
        ]
      }
    ]
  }
}
```

---

## 4. Action Item Management

### Create Action Item Payload (`POST /api/action-items`)
```json
{
  "meetingId": "your-meeting-uuid-here",
  "task": "Prepare release notes",
  "assignee": "Alex",
  "dueDate": "2026-06-10T12:00:00.000Z",
  "status": "PENDING"
}
```

### Overdue Task Detection Example (`GET /api/action-items/overdue`)
*If an action item has `status != "COMPLETED"` and `dueDate` is set to `2026-05-01T12:00:00.000Z` (which is in the past), calling `/api/action-items/overdue` returns:*
```json
{
  "traceId": "1970fb44-5658-4854-a275-cd1f6deffc4c",
  "success": true,
  "data": [
    {
      "id": "4d0a0c27-7d54-46bf-b02a-ac38f87025a5",
      "meetingId": "598d3b59-7583-4e7e-9762-c783bf009f75",
      "task": "Prepare release notes",
      "assignee": "Alex",
      "dueDate": "2026-05-01T12:00:00.000Z",
      "status": "PENDING",
      "createdAt": "2026-06-10T10:18:45.000Z",
      "meeting": {
        "title": "Q3 Launch Planning Sync",
        "meetingDate": "2026-06-10T10:00:00.000Z"
      }
    }
  ]
}
```

export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Meeting Intelligence Service API",
    description: "Production-ready service for processing meeting transcripts, extracting action items, performing AI-grounded analysis with citations, and sending overdue task notifications.",
    version: "1.0.0"
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Development Server"
    }
  ],
  paths: {
    "/health": {
      get: {
        summary: "Health Check",
        description: "Checks if the server is up and running.",
        responses: {
          "200": {
            description: "Server is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "UP" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/evaluation": {
      get: {
        summary: "Evaluation Information",
        description: "Returns candidate metadata and features implemented.",
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/signup": {
      post: {
        summary: "User Signup",
        description: "Registers a new user and issues a JWT token.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Jane Doe" },
                  email: { type: "string", format: "email", example: "jane@example.com" },
                  password: { type: "string", format: "password", example: "secret123" }
                },
                required: ["name", "email", "password"]
              }
            }
          },
          responses: {
            "201": {
              description: "Created",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/UnifiedResponse"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/login": {
      post: {
        summary: "User Login",
        description: "Logs in an existing user and issues a JWT token.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", format: "email", example: "jane@example.com" },
                  password: { type: "string", format: "password", example: "secret123" }
                },
                required: ["email", "password"]
              }
            }
          },
          responses: {
            "200": {
              description: "Success",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/UnifiedResponse"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/me": {
      get: {
        summary: "Current User Profile",
        description: "Retrieves the authenticated user's details.",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/meetings": {
      get: {
        summary: "List Meetings",
        description: "Retrieves a paginated list of meetings owned by the user.",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 }, description: "Page number" },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 }, description: "Number of items per page" }
        ],
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      },
      post: {
        summary: "Create Meeting",
        description: "Creates a new meeting record with transcript segments.",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateMeetingRequest"
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Created",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/meetings/{id}": {
      get: {
        summary: "Get Meeting Details",
        description: "Retrieves a specific meeting's details including segments.",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/meetings/{id}/analyze": {
      post: {
        summary: "Analyze Meeting Transcript",
        description: "Performs AI analysis to generate grounded summary, decisions, follow-ups, and action items with citations, and auto-saves Action Items as PENDING.",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/action-items": {
      get: {
        summary: "List Action Items",
        description: "Retrieves action items with filters for status, assignee, and meetingId.",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["PENDING", "IN_PROGRESS", "COMPLETED"] }, description: "Filter by status" },
          { name: "assignee", in: "query", schema: { type: "string" }, description: "Filter by assignee name" },
          { name: "meetingId", in: "query", schema: { type: "string", format: "uuid" }, description: "Filter by meeting ID" }
        ],
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      },
      post: {
        summary: "Create Action Item",
        description: "Manually creates an action item associated with a meeting.",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  meetingId: { type: "string", format: "uuid" },
                  task: { type: "string" },
                  assignee: { type: "string" },
                  dueDate: { type: "string", format: "date-time" },
                  status: { type: "string", enum: ["PENDING", "IN_PROGRESS", "COMPLETED"], default: "PENDING" }
                },
                required: ["meetingId", "task", "assignee", "dueDate"]
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Created",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/action-items/{id}/status": {
      patch: {
        summary: "Update Action Item Status",
        description: "Updates the status of a specific action item.",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string", enum: ["PENDING", "IN_PROGRESS", "COMPLETED"] }
                },
                required: ["status"]
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/action-items/overdue": {
      get: {
        summary: "Get Overdue Action Items",
        description: "Retrieves all action items that are not COMPLETED and have a due date in the past.",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": {
            description: "Success",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UnifiedResponse"
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      UnifiedResponse: {
        type: "object",
        properties: {
          traceId: { type: "string", format: "uuid" },
          success: { type: "boolean" },
          data: { type: "object", nullable: true },
          error: {
            type: "object",
            nullable: true,
            properties: {
              code: { type: "string", example: "VALIDATION_ERROR" },
              message: { type: "string", example: "Meeting title is required" }
            }
          }
        },
        required: ["traceId", "success"]
      },
      CreateMeetingRequest: {
        type: "object",
        properties: {
          title: { type: "string", example: "Sprint Planning" },
          participants: { type: "array", items: { type: "string" }, example: ["Alice", "Bob"] },
          meetingDate: { type: "string", format: "date-time", example: "2026-06-10T10:00:00Z" },
          transcript: { type: "string", example: "Alice: Let's discuss task 1. Bob: I will write release notes." },
          segments: {
            type: "array",
            items: {
              type: "object",
              properties: {
                timestamp: { type: "string", example: "00:15" },
                speaker: { type: "string", example: "Alice" },
                text: { type: "string", example: "Let's discuss task 1." }
              },
              required: ["timestamp", "speaker", "text"]
            }
          }
        },
        required: ["title", "participants", "meetingDate", "transcript"]
      }
    }
  }
};

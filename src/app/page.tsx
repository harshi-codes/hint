import React from "react";

export default function Home() {
  return (
    <div style={styles.container}>
      {/* Background blobs for premium ambient lighting */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      <header style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>⚡</span> Meeting Intel
        </div>
        <nav style={styles.nav}>
          <a href="/api/docs" style={styles.navLink}>API Documentation</a>
          <a href="/health" style={styles.navLink}>Health Status</a>
        </nav>
      </header>

      <main style={styles.main}>
        <section style={styles.hero}>
          <h1 style={styles.title}>
            Turn Raw Conversations into <span style={styles.gradientText}>Structured Action</span>
          </h1>
          <p style={styles.subtitle}>
            A production-ready Meeting Intelligence Service. Ingest transcripts, perform 
            grounded AI analysis with citations, track action items, and trigger automated reminders.
          </p>

          <div style={styles.buttonGroup}>
            <a href="/api/docs" style={styles.primaryButton}>
              Explore Swagger Docs
            </a>
            <a href="/health" style={styles.secondaryButton}>
              Check API Health
            </a>
          </div>
        </section>

        <section style={styles.grid}>
          {/* Card 1: JWT Authentication */}
          <div style={styles.card}>
            <div style={styles.cardIcon}>🔐</div>
            <h3 style={styles.cardTitle}>Secure Authentication</h3>
            <p style={styles.cardDescription}>
              JWT authentication via HTTP cookies or Bearer headers. Protected endpoints enforce 
              strict user context resolving.
            </p>
            <div style={styles.tag}>JWT + Bcrypt</div>
          </div>

          {/* Card 2: Meeting & Transcript Management */}
          <div style={styles.card}>
            <div style={styles.cardIcon}>📁</div>
            <h3 style={styles.cardTitle}>Meeting Ingestion</h3>
            <p style={styles.cardDescription}>
              Create meetings containing participants, metadata, dates, and full dialogue segments 
              mapped by speaker, text, and timestamp.
            </p>
            <div style={styles.tag}>Prisma + PostgreSQL</div>
          </div>

          {/* Card 3: Grounded AI Analysis */}
          <div style={styles.card}>
            <div style={styles.cardIcon}>🧠</div>
            <h3 style={styles.cardTitle}>Grounded AI Analysis</h3>
            <p style={styles.cardDescription}>
              Extract summaries, decisions, and follow-ups. Every single insight is strictly citation-grounded 
              referencing source dialogue timestamps.
            </p>
            <div style={styles.tag}>Gemini / OpenAI</div>
          </div>

          {/* Card 4: Action Item Tracking */}
          <div style={styles.card}>
            <div style={styles.cardIcon}>✓</div>
            <h3 style={styles.cardTitle}>Action Item Management</h3>
            <p style={styles.cardDescription}>
              AI-generated action items propagate automatically to the database. Track assignees, 
              due dates, and status (Pending, In Progress, Completed).
            </p>
            <div style={styles.tag}>Zod Validation</div>
          </div>

          {/* Card 5: Cron Background Scheduler */}
          <div style={styles.card}>
            <div style={styles.cardIcon}>⏰</div>
            <h3 style={styles.cardTitle}>Background Cron System</h3>
            <p style={styles.cardDescription}>
              Runs hourly checks on Next.js startup to identify overdue items, send notifications, 
              and write audit logs to ReminderHistory.
            </p>
            <div style={styles.tag}>node-cron</div>
          </div>

          {/* Card 6: Reusable Notification Gateway */}
          <div style={styles.card}>
            <div style={styles.cardIcon}>📢</div>
            <h3 style={styles.cardTitle}>Telegram Alerts</h3>
            <p style={styles.cardDescription}>
              A notification module communicating with the Telegram Bot API to dispatch 
              automated alerts for overdue tasks directly to your channels.
            </p>
            <div style={styles.tag}>Telegram Bot API</div>
          </div>
        </section>
      </main>

      <footer style={styles.footer}>
        <p>© 2026 Meeting Intelligence Service. Built with Next.js 16, TypeScript, PostgreSQL, Prisma & Vitest.</p>
      </footer>
    </div>
  );
}

// Styling system using premium tokens, gradients, dark theme, and glassmorphism
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#0b0f19",
    color: "#f1f5f9",
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    overflow: "hidden",
  },
  blob1: {
    position: "absolute",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(0,0,0,0) 70%)",
    top: "-100px",
    left: "-100px",
    zIndex: 0,
    pointerEvents: "none",
  },
  blob2: {
    position: "absolute",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(6,182,212,0.1) 0%, rgba(0,0,0,0) 70%)",
    bottom: "-150px",
    right: "-100px",
    zIndex: 0,
    pointerEvents: "none",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 40px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
    zIndex: 10,
    backgroundColor: "rgba(11, 15, 25, 0.7)",
    backdropFilter: "blur(12px)",
  },
  logo: {
    fontSize: "20px",
    fontWeight: 700,
    letterSpacing: "-0.5px",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  logoIcon: {
    color: "#6366f1",
  },
  nav: {
    display: "flex",
    gap: "24px",
  },
  navLink: {
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: 500,
    transition: "color 0.2s ease",
  },
  main: {
    flex: 1,
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "80px 24px",
    width: "100%",
    zIndex: 10,
    display: "flex",
    flexDirection: "column",
    gap: "80px",
  },
  hero: {
    textAlign: "center",
    maxWidth: "800px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    alignItems: "center",
  },
  title: {
    fontSize: "48px",
    fontWeight: 800,
    letterSpacing: "-1.5px",
    lineHeight: 1.15,
    color: "#fff",
  },
  gradientText: {
    background: "linear-gradient(to right, #6366f1, #06b6d4)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    fontSize: "18px",
    lineHeight: 1.6,
    color: "#94a3b8",
    maxWidth: "680px",
  },
  buttonGroup: {
    display: "flex",
    gap: "16px",
    marginTop: "16px",
  },
  primaryButton: {
    padding: "14px 28px",
    borderRadius: "12px",
    backgroundColor: "#6366f1",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "15px",
    boxShadow: "0 4px 14px 0 rgba(99, 102, 241, 0.3)",
    transition: "all 0.2s ease",
  },
  secondaryButton: {
    padding: "14px 28px",
    borderRadius: "12px",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    color: "#f1f5f9",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "15px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    transition: "all 0.2s ease",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "24px",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    borderRadius: "16px",
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    backdropFilter: "blur(8px)",
    transition: "transform 0.2s ease, border-color 0.2s ease",
  },
  cardIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    color: "#6366f1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
  },
  cardTitle: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#fff",
  },
  cardDescription: {
    fontSize: "14px",
    lineHeight: 1.5,
    color: "#94a3b8",
  },
  tag: {
    alignSelf: "flex-start",
    fontSize: "11px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: "#06b6d4",
    backgroundColor: "rgba(6, 182, 212, 0.08)",
    padding: "4px 8px",
    borderRadius: "6px",
    marginTop: "auto",
  },
  footer: {
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    padding: "32px",
    textAlign: "center",
    fontSize: "13px",
    color: "#64748b",
    zIndex: 10,
  },
};

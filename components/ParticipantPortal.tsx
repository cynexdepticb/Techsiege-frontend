"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type ProblemStatement = {
  id: string;
  trackId: string;
  title: string;
  brief: string;
  expectedOutcome: string;
  considerations: string[];
  evaluationFocus: string[];
};

type Project = {
  problemStatementId: string;
  problemStatementTitle?: string;
  projectTitle: string;
  solutionSummary: string;
  targetUsers: string;
  techStack: string[];
  architecture: string;
  keyFeatures: string;
  dataAndApis: string;
  aiUsage: string;
  repositoryUrl: string;
  demoUrl: string;
  deploymentUrl: string;
  innovation: string;
  scalability: string;
  limitations: string;
  testingApproach: string;
  teamContributions: string;
  priorWorkDeclaration: string;
  submissionStatus?: "DRAFT" | "SUBMITTED";
  updatedAt?: string;
  submittedAt?: string | null;
};

type Profile = {
  team: {
    code: string;
    name: string;
    institution: string;
    trackId: string;
    registrationStatus: string;
    paymentStatus: string;
  };
  problemStatements: ProblemStatement[];
  project: Project | null;
};

const EMPTY_PROJECT: Project = {
  problemStatementId: "",
  projectTitle: "",
  solutionSummary: "",
  targetUsers: "",
  techStack: [],
  architecture: "",
  keyFeatures: "",
  dataAndApis: "",
  aiUsage: "",
  repositoryUrl: "",
  demoUrl: "",
  deploymentUrl: "",
  innovation: "",
  scalability: "",
  limitations: "",
  testingApproach: "",
  teamContributions: "",
  priorWorkDeclaration: "",
};

function parseTechStack(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 20);
}

const TRACK_NAMES: Record<string, string> = {
  "agentic-ai": "Agentic AI & Automation",
  cybersecurity: "Cybersecurity & Digital Trust",
  "climate-energy": "Climate & Energy Intelligence",
  "digital-health": "Digital Health & Accessibility",
  "civic-tech": "Civic & Public Infrastructure",
};

export default function ParticipantPortal() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [project, setProject] = useState<Project>(EMPTY_PROJECT);
  const [techStackInput, setTechStackInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<"login" | "save" | "submit" | "logout" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    try {
      const response = await fetch("/api/participant/profile", { cache: "no-store" });
      if (response.status === 401) return;
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message ?? "Could not load your project workspace.");
      setProfile(data);
      setProject(data.project ?? EMPTY_PROJECT);
      setTechStackInput(data.project?.techStack?.join(", ") ?? "");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load your project workspace.");
    } finally {
      setLoading(false);
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy("login");
    setError("");
    try {
      const response = await fetch("/api/participant/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamCode: form.get("teamCode"), password: form.get("password") }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message ?? "Could not log in.");
      await loadProfile();
      window.dispatchEvent(new Event("participant-auth-changed"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not log in.");
    } finally {
      setBusy(null);
    }
  }

  async function save(submit: boolean) {
    setBusy(submit ? "submit" : "save");
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/participant/project", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...project, techStack: parseTechStack(techStackInput), submit }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(formatApiError(data, "Could not save the project details."));
      setProfile(data);
      setProject(data.project);
      setTechStackInput(data.project?.techStack?.join(", ") ?? "");
      setMessage(data.message);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save the project details.");
    } finally {
      setBusy(null);
    }
  }

  async function logout() {
    setBusy("logout");
    await fetch("/api/participant/logout", { method: "POST" });
    setProfile(null);
    setProject(EMPTY_PROJECT);
    setTechStackInput("");
    setMessage("");
    setError("");
    window.dispatchEvent(new Event("participant-auth-changed"));
    setBusy(null);
  }

  const requiredComplete = useMemo(() => Boolean(
    project.problemStatementId && project.projectTitle && project.solutionSummary && project.targetUsers
    && project.techStack.length && project.architecture && project.keyFeatures && project.innovation
    && project.priorWorkDeclaration,
  ), [project]);

  if (loading) return <div className="portal-loading" role="status">Opening participant workspace…</div>;
  if (!profile) return <LoginForm login={login} busy={busy === "login"} error={error} />;

  const selected = profile.problemStatements.find((statement) => statement.id === project.problemStatementId);
  return (
    <div className="portal-layout">
      <aside className="portal-team-panel">
        <div>
          <p className="portal-code">{profile.team.code}</p>
          <h1>{profile.team.name}</h1>
          <p>{profile.team.institution}</p>
        </div>
        <dl>
          <div><dt>Track</dt><dd>{TRACK_NAMES[profile.team.trackId] ?? profile.team.trackId}</dd></div>
          <div><dt>Project brief</dt><dd>{project.submissionStatus === "SUBMITTED" ? "Ready for evaluation" : "Draft"}</dd></div>
          <div><dt>Required details</dt><dd>{requiredComplete ? "Complete" : "In progress"}</dd></div>
        </dl>
        <button className="page-link portal-logout" type="button" onClick={logout} disabled={busy === "logout"}>Log out</button>
      </aside>

      <main className="portal-workspace">
        <div className="portal-intro">
          <p className="event-number">Hackathon project workspace</p>
          <h2>Define what your team is building.</h2>
          <p>Choose one statement from your registered track, then give the judges enough technical and product context to evaluate the work.</p>
        </div>

        <section className="portal-section" aria-labelledby="problem-heading">
          <div className="portal-section-heading"><span>1</span><div><h3 id="problem-heading">Problem statement</h3><p>Choose the challenge your project will address.</p></div></div>
          <div className="problem-grid">
            {profile.problemStatements.map((statement) => (
              <label key={statement.id} className={`problem-option ${project.problemStatementId === statement.id ? "problem-option--selected" : ""}`}>
                <input type="radio" name="problemStatement" checked={project.problemStatementId === statement.id} onChange={() => setProject({ ...project, problemStatementId: statement.id })} />
                <strong>{statement.title}</strong>
                <span>{statement.brief}</span>
                <small>Judges will focus on {statement.evaluationFocus.join(", ").toLowerCase()}.</small>
              </label>
            ))}
          </div>
          {selected && <div className="selected-problem-brief">
            <p>Selected challenge</p>
            <h4>{selected.title}</h4>
            <div>
              <section><strong>Expected outcome</strong><p>{selected.expectedOutcome}</p></section>
              <section><strong>Design considerations</strong><ul>{selected.considerations.map((item) => <li key={item}>{item}</li>)}</ul></section>
              <section><strong>Judging focus</strong><ul>{selected.evaluationFocus.map((item) => <li key={item}>{item}</li>)}</ul></section>
            </div>
          </div>}
        </section>

        <section className="portal-section" aria-labelledby="solution-heading">
          <div className="portal-section-heading"><span>2</span><div><h3 id="solution-heading">Solution</h3><p>Explain the users, value, and scope clearly.</p></div></div>
          <div className="portal-fields portal-fields--two">
            <Field label="Project title" required value={project.projectTitle} onChange={(value) => setProject({ ...project, projectTitle: value })} maxLength={120} />
            <Field label="Target users" required value={project.targetUsers} onChange={(value) => setProject({ ...project, targetUsers: value })} multiline maxLength={1000} />
            <Field label="Solution summary" required value={project.solutionSummary} onChange={(value) => setProject({ ...project, solutionSummary: value })} multiline maxLength={2000} wide />
            <Field label="Key features" required help="List the main workflows your prototype demonstrates." value={project.keyFeatures} onChange={(value) => setProject({ ...project, keyFeatures: value })} multiline maxLength={2000} wide />
            <Field label="What is innovative?" required value={project.innovation} onChange={(value) => setProject({ ...project, innovation: value })} multiline maxLength={2000} wide />
          </div>
        </section>

        <section className="portal-section" aria-labelledby="build-heading">
          <div className="portal-section-heading"><span>3</span><div><h3 id="build-heading">Technical approach</h3><p>Describe how the prototype works and what it depends on.</p></div></div>
          <div className="portal-fields portal-fields--two">
            <Field label="Technology stack" required help="Comma-separated, for example Next.js, FastAPI, PostgreSQL, Qwen." value={techStackInput} onChange={(value) => { setTechStackInput(value); setProject({ ...project, techStack: parseTechStack(value) }); }} maxLength={500} wide />
            <Field label="Architecture and data flow" required value={project.architecture} onChange={(value) => setProject({ ...project, architecture: value })} multiline maxLength={3000} wide />
            <Field label="Datasets and APIs" value={project.dataAndApis} onChange={(value) => setProject({ ...project, dataAndApis: value })} multiline maxLength={2000} />
            <Field label="AI or model usage" help="Name models, prompts, agents, guardrails, and where human review happens." value={project.aiUsage} onChange={(value) => setProject({ ...project, aiUsage: value })} multiline maxLength={2000} />
            <Field label="Scalability" value={project.scalability} onChange={(value) => setProject({ ...project, scalability: value })} multiline maxLength={2000} />
            <Field label="Known limitations" value={project.limitations} onChange={(value) => setProject({ ...project, limitations: value })} multiline maxLength={2000} />
            <Field label="Testing and validation" help="Describe test users, scenarios, metrics, or technical checks completed." value={project.testingApproach} onChange={(value) => setProject({ ...project, testingApproach: value })} multiline maxLength={2000} />
            <Field label="Team contributions" help="State what each team member built or researched." value={project.teamContributions} onChange={(value) => setProject({ ...project, teamContributions: value })} multiline maxLength={2000} />
          </div>
        </section>

        <section className="portal-section" aria-labelledby="evidence-heading">
          <div className="portal-section-heading"><span>4</span><div><h3 id="evidence-heading">Evidence and declaration</h3><p>Give judges a direct path to inspect the work.</p></div></div>
          <div className="portal-fields portal-fields--two">
            <Field label="Source repository URL" type="url" value={project.repositoryUrl} onChange={(value) => setProject({ ...project, repositoryUrl: value })} maxLength={500} />
            <Field label="Demo video URL" type="url" value={project.demoUrl} onChange={(value) => setProject({ ...project, demoUrl: value })} maxLength={500} />
            <Field label="Live deployment URL" type="url" value={project.deploymentUrl} onChange={(value) => setProject({ ...project, deploymentUrl: value })} maxLength={500} />
            <Field label="Originality and prior work" required help="State what existed before the event and what your team built during TechSiege." value={project.priorWorkDeclaration} onChange={(value) => setProject({ ...project, priorWorkDeclaration: value })} multiline maxLength={1000} wide />
          </div>
        </section>

        {(message || error) && <p className={`status-message ${error ? "status-message--error" : "status-message--success"}`} role="status">{error || message}</p>}
        <div className="portal-actions">
          <p>{project.updatedAt ? `Last saved ${formatTime(project.updatedAt)}` : "Your first save creates the team project brief."}</p>
          <button className="button button--quiet" type="button" onClick={() => save(false)} disabled={busy !== null}>{busy === "save" ? "Saving…" : "Save draft"}</button>
          <button className="button" type="button" onClick={() => save(true)} disabled={busy !== null}>{busy === "submit" ? "Submitting…" : project.submissionStatus === "SUBMITTED" ? "Update evaluation brief" : "Submit for evaluation"}</button>
        </div>
      </main>
    </div>
  );
}

function formatApiError(data: { message?: string; errors?: Array<{ path?: string; message?: string }> }, fallback: string) {
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((error) => `${error.path || "Field"}: ${error.message || "Invalid value"}`).join(" ");
  }
  return data.message || fallback;
}

function LoginForm({ login, busy, error }: { login: (event: FormEvent<HTMLFormElement>) => void; busy: boolean; error: string }) {
  const [resetMode, setResetMode] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");

  async function requestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setResetBusy(true);
    setResetMessage("");
    setResetError("");
    try {
      const response = await fetch("/api/participant/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamCode: form.get("teamCode") }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message ?? "Could not request a reset link.");
      setResetMessage(data.message);
    } catch (reason) {
      setResetError(reason instanceof Error ? reason.message : "Could not request a reset link.");
    } finally {
      setResetBusy(false);
    }
  }

  return (
    <main className="portal-login">
      <div className="portal-login-copy">
        <p className="event-number">Participant workspace</p>
        <h1>Turn your registered idea into an evaluation brief.</h1>
        <p>Hackathon participants can choose a problem statement, document the technical approach, and give judges the links they need.</p>
      </div>
      {resetMode ? (
        <form className="portal-login-form" onSubmit={requestReset}>
          <h2>Reset password</h2>
          <p>Enter your Team ID. If the team is eligible, we will email a 30-minute reset link to the registered team leader.</p>
          <label className="field-label">Team ID<input className="form-control" name="teamCode" autoComplete="username" placeholder="TSG-XXXX" required maxLength={16} /></label>
          {resetMessage && <p className="status-message status-message--success" role="status">{resetMessage}</p>}
          {resetError && <p className="status-message status-message--error" role="alert">{resetError}</p>}
          <button className="button" type="submit" disabled={resetBusy}>{resetBusy ? "Sending link…" : "Email reset link"}</button>
          <button className="page-link portal-text-button" type="button" onClick={() => setResetMode(false)}>Return to team login</button>
        </form>
      ) : (
        <form className="portal-login-form" onSubmit={login}>
          <h2>Team login</h2>
          <p>Use your team ID and the temporary password sent to the team leader on 4 December at 9:00 AM IST.</p>
          <label className="field-label">Team ID<input className="form-control" name="teamCode" autoComplete="username" placeholder="TSG-XXXX" required maxLength={16} /></label>
          <label className="field-label">Password<input className="form-control" name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={128} /></label>
          {error && <p className="status-message status-message--error" role="alert">{error}</p>}
          <button className="button" type="submit" disabled={busy}>{busy ? "Checking team…" : "Open project workspace"}</button>
          <button className="page-link portal-text-button" type="button" onClick={() => setResetMode(true)}>Forgot password?</button>
        </form>
      )}
    </main>
  );
}

function Field({ label, value, onChange, help, required, multiline, wide, type = "text", maxLength }: {
  label: string; value: string; onChange: (value: string) => void; help?: string; required?: boolean;
  multiline?: boolean; wide?: boolean; type?: string; maxLength: number;
}) {
  return <label className={`field-label portal-field ${wide ? "portal-field--wide" : ""}`}>
    <span>{label}{required ? " *" : ""}</span>
    {help && <small>{help}</small>}
    {multiline
      ? <textarea className="form-control" value={value} onChange={(event) => onChange(event.target.value)} required={required} maxLength={maxLength} rows={5} />
      : <input className="form-control" type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} maxLength={maxLength} />}
    <small className="portal-count">{value.length}/{maxLength}</small>
  </label>;
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value));
}

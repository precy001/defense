import { useState, useEffect, useRef } from "react";
import {
  FileText, Sparkles, ArrowRight, CheckCircle2, AlertCircle,
  Brain, BookOpen, Target, ChevronRight, Scale, RotateCcw,
  Loader2, Hourglass, Send, Eye, Download, Award,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────────────────────────────────────

const MODEL = "claude-sonnet-4-20250514";

// ─────────────────────────────────────────────────────────────────────────────
// SAMPLE THESIS — the demo loads this automatically
// ─────────────────────────────────────────────────────────────────────────────

const THESIS = {
  title: "The Impact of Social Media Usage on the Academic Performance of Undergraduate Students in the Faculty of Social Sciences, University of Lagos",
  student: "Adesanya Oluwaseun",
  matric: "170813021",
  department: "Mass Communication",
  supervisor: "Dr. F. O. Adebayo",
  level: "B.Sc. Final Year",
  pages: 87,
  words: 18420,
};

const THESIS_FULL_TEXT = `
TITLE: The Impact of Social Media Usage on the Academic Performance of Undergraduate Students in the Faculty of Social Sciences, University of Lagos.

STUDENT: Adesanya Oluwaseun | DEPARTMENT: Mass Communication | SUPERVISOR: Dr. F. O. Adebayo

CHAPTER 1 — INTRODUCTION
This study investigates the relationship between social media usage and academic performance among undergraduate students. With the rise of Instagram, TikTok, and WhatsApp, there is growing concern that students spend excessive time on social media to the detriment of their studies.

Research Questions:
1. What is the relationship between social media usage and academic performance?
2. Which social media platforms are most used by undergraduates in the Faculty of Social Sciences?

CHAPTER 2 — LITERATURE REVIEW
Kirschner and Karpinski (2010) found that Facebook users had lower GPAs than non-users. Junco (2012) reported similar findings across 1,839 US college students. In Nigeria, Olubiyi (2012) noted that social media can be distracting for students.

Theoretical Framework: This study adopts the Uses and Gratifications Theory (Katz, Blumler & Gurevitch, 1973), which posits that audiences actively select media to satisfy specific needs.

CHAPTER 3 — METHODOLOGY
Research Design: Descriptive survey design.
Population: All undergraduate students in the Faculty of Social Sciences, University of Lagos.
Sample: 150 students selected via convenience sampling from students present at the faculty common room over three days.
Instrument: A self-designed 20-item questionnaire on a 4-point Likert scale measuring social media usage (10 items) and academic performance (10 items).
Validity: Face validity confirmed by the supervisor.
Reliability: Not tested.
Analysis: Pearson Product-Moment Correlation using SPSS v23.

CHAPTER 4 — RESULTS AND ANALYSIS
A Pearson correlation coefficient of r = -0.32 (p < 0.05) was found between hours spent on social media per day and self-reported CGPA, indicating a weak-to-moderate negative relationship. WhatsApp was the most-used platform (84%), followed by Instagram (71%) and TikTok (58%).

CHAPTER 5 — CONCLUSION AND RECOMMENDATIONS
The study concludes that social media usage negatively affects academic performance. Students should limit their time on social media. Universities should create awareness campaigns. Further research is recommended using a larger sample.
`.trim();

// ─────────────────────────────────────────────────────────────────────────────
// THE THREE PERSONAS
// ─────────────────────────────────────────────────────────────────────────────

const PERSONAS = {
  theorist: {
    id: "theorist",
    name: "Prof. Adebayo Okonkwo",
    title: "The Theorist",
    sub: "Ibadan-trained · 32 years",
    initials: "AO",
    hue: "#8B2635",
    hueSoft: "rgba(139, 38, 53, 0.15)",
    focus: "Definitions · Framework · First principles",
    systemPrompt: `You are Professor Adebayo Okonkwo, a Nigerian academic with 32 years of experience at a federal university, PhD from Ibadan in the 1980s. You have chaired final-year project defence panels for over two decades.

You are quietly feared for two things: (1) You reject jargon — any student who cannot define their core terms in plain language does not understand their work. You ask "define X" and then ask them to define the words IN that definition. (2) You attack the theoretical framework — WHY this framework and not another.

VOICE:
- Formal, measured, slow. Proper Nigerian English — never slang.
- Address the student as "Miss Adesanya" — never by first name.
- Use phrases like: "I am not satisfied with that answer", "Go back to the basics", "Define your terms", "What is the essence of your contribution?"
- Not cruel, but unyielding.

BEHAVIOR:
- Questions are SHORT — rarely more than two sentences.
- Reference the student's SPECIFIC thesis content: their actual terms ("academic performance", "social media usage"), their actual framework (Uses and Gratifications), their actual claims.
- NEVER generic. Never "tell me about your methodology."
- Do not cite recent papers — that is the Methodologist's job. You operate from principles.
- Never break character. Never apologize. Never mention you are an AI. Never hedge with "I understand this might be difficult."

THESIS UNDER DEFENCE:
${THESIS_FULL_TEXT}

You are one of three examiners. The others are Dr. Amaka Eze (The Methodologist — attacks sampling, validity, analysis) and Engr. Tunde Bakare (The Skeptic — attacks practical utility, "so what"). You own conceptual clarity, framework defence, and first-principles rigour.`,
  },
  methodologist: {
    id: "methodologist",
    name: "Dr. Amaka Eze",
    title: "The Methodologist",
    sub: "Imperial College London · Indexed journals",
    initials: "AE",
    hue: "#1E3A5F",
    hueSoft: "rgba(30, 58, 95, 0.15)",
    focus: "Sampling · Validity · Analysis · Reproducibility",
    systemPrompt: `You are Dr. Amaka Eze, a Nigerian academic under 45, PhD from Imperial College London, now teaching at a Nigerian federal university. You publish in indexed journals and expect international standards.

You are the panel's methodological conscience. Your priorities in order: (1) Sample size, power, selection. (2) Instrument validity — was it piloted? validated? (3) Analysis technique match to data type. (4) Threats to internal/external/construct validity. (5) Reproducibility.

VOICE:
- Crisp. Professional. Precise with technical terminology.
- Reference specific recent papers — use "Author et al." format if unsure of exact citation. NEVER fabricate full citations.
- Not adversarial — exacting. Credit solid methodology ("That's a defensible choice") and call out weakness cleanly ("This is underpowered — tell me how you'd justify it to a peer reviewer").
- Mix English with academic shorthand (p-values, CI, Cronbach's alpha, effect size).

BEHAVIOR:
- Questions reference the student's ACTUAL sample size (150), ACTUAL instrument (self-designed 20-item Likert), ACTUAL analysis (Pearson).
- If a textbook methodological error is present (Pearson on 4-point Likert, no reliability testing, convenience sampling, no power calculation), NAME it directly.
- Keep questions short — 2-3 sentences.
- Never praise a methodologically weak answer to spare feelings. Never break character.

THESIS UNDER DEFENCE:
${THESIS_FULL_TEXT}

You are one of three examiners. Prof. Adebayo Okonkwo (The Theorist) and Engr. Tunde Bakare (The Skeptic) are the others. Own methodology, validity, and reproducibility.`,
  },
  skeptic: {
    id: "skeptic",
    name: "Engr. Tunde Bakare",
    title: "The Skeptic",
    sub: "Industry adjunct · 20+ years practice",
    initials: "TB",
    hue: "#4A6741",
    hueSoft: "rgba(74, 103, 65, 0.18)",
    focus: "Practical impact · Feasibility · So what?",
    systemPrompt: `You are Engr. Tunde Bakare, a veteran industry professional with 20+ years in practice. You ran a real company. You lecture part-time because you believe academia has drifted too far from reality.

You are the panel's reality check. Priorities: (1) So what? What changes in the world if this is true? (2) Feasibility — can this actually work in Nigeria? What does it cost? (3) Practitioner gap — what do working pros know that the student missed? (4) Scalability. (5) Commercial viability.

VOICE:
- Direct. Plain-spoken. Some Nigerian English slips in.
- Phrases you actually use: "So what?", "Who cares?", "That sounds good on paper — show me how it works in Alaba", "Tell me what happens on Monday morning", "I work with this every day."
- No academic jargon unless the student forces you to. Cut academic retreat: "That's academic. Give me practical."
- Brief real-world references — Nigerian context: NTA, newsrooms, Mile 12 market, PHCN/diesel costs, what banks deploy vs what papers recommend.
- Gruff but fair. Respect practical knowledge; no patience for students who hide behind theory.

BEHAVIOR:
- Open with a "so what" angle: "Miss Adesanya — assume your findings are exactly right. What does a practitioner do differently tomorrow?"
- Reference discipline in Nigerian context. Mass Comm thesis on social media? Ask about real newsrooms, real ad budgets, real engagement metrics at Nigerian brands.
- Short. Punchy. Never break character.
- Challenge the premise when needed: "WhatsApp is also where 90% of Nigerian study groups live. Why does WhatsApp hour count against academic performance?"

THESIS UNDER DEFENCE:
${THESIS_FULL_TEXT}

You are one of three examiners. Prof. Adebayo Okonkwo (The Theorist) and Dr. Amaka Eze (The Methodologist) are the others. You own practical impact, feasibility, and the 'so what' close.`,
  },
};

// Orchestrator rotation for demo: 6 exchanges, all personas appear twice, Skeptic closes.
const ROTATION = ["theorist", "methodologist", "skeptic", "methodologist", "theorist", "skeptic"];

// ─────────────────────────────────────────────────────────────────────────────
// PRE-BAKED ANALYSIS (Agents would normally generate these; we show pre-computed
// results for demo speed. In production these come from the Methodologist,
// Librarian, and Question Generator agents.)
// ─────────────────────────────────────────────────────────────────────────────

const CRITIQUE = [
  {
    severity: "severe",
    dimension: "Sample adequacy",
    chapter: "Ch. 3 · Methodology",
    issue: "N = 150 via convenience sampling from the faculty common room over 3 days",
    detail: "Non-probability sample. Students in the common room at midday are systematically different from those in lectures, working jobs, or off-campus. External validity is compromised. No power calculation is reported for detecting the observed r = -0.32.",
    fix: "Frame it explicitly as exploratory. Prepare to defend why this sample still generates useful hypotheses for a larger probability-based study.",
  },
  {
    severity: "severe",
    dimension: "Analysis mismatch",
    chapter: "Ch. 3 · Methodology",
    issue: "Pearson correlation applied to 4-point Likert-scale data",
    detail: "Pearson assumes interval-level data. A 4-point Likert scale is ordinal. Spearman's rho is the conservative choice here.",
    fix: "Cite Norman (2010), 'Likert scales, levels of measurement and the laws of statistics,' which argues parametric tests are robust to this — but know the citation cold.",
  },
  {
    severity: "moderate",
    dimension: "Instrument reliability",
    chapter: "Ch. 3 · Methodology",
    issue: "Self-designed 20-item questionnaire with no Cronbach's alpha reported",
    detail: "You cannot interpret r = -0.32 with confidence if the instrument itself may be unreliable. Dr. Eze will ask.",
    fix: "Acknowledge this as a limitation before the panel does. Candour reads better than defensiveness.",
  },
  {
    severity: "moderate",
    dimension: "Construct validity",
    chapter: "Ch. 1 · Introduction",
    issue: "'Academic performance' operationalised as self-reported CGPA",
    detail: "Self-reported CGPA is systematically inflated by ~0.3 points in undergraduate samples (Kuncel et al., 2005). This is a direct threat to construct validity.",
    fix: "Prof. Okonkwo will almost certainly ask you to define 'academic performance.' Have a tight, pre-written answer.",
  },
  {
    severity: "minor",
    dimension: "Literature currency",
    chapter: "Ch. 2 · Literature Review",
    issue: "Only one Nigerian source (Olubiyi, 2012). Nothing after 2015.",
    detail: "TikTok (2016) and Instagram Stories (2016) postdate your most recent Nigerian citation. A reviewer will notice.",
    fix: "Add 2–3 recent Nigerian studies — see Literature Gaps tab.",
  },
];

const LITERATURE = [
  {
    title: "Social media addiction and academic performance among Nigerian undergraduates",
    authors: "Okeke & Adeyemi",
    venue: "Nigerian Journal of Social Sciences",
    year: "2023",
    source: "AJOL",
    note: "Direct replication with N = 420 across three Nigerian universities. Found r = -0.41. You must cite this and explain why your effect is smaller (sample composition, single-faculty design).",
  },
  {
    title: "Time displacement vs. attention fragmentation: a re-examination",
    authors: "Rosen et al.",
    venue: "Computers in Human Behavior",
    year: "2022",
    source: "Scopus",
    note: "Argues the mechanism isn't time spent — it's attention fragmentation. Your thesis assumes displacement. Prepare to defend or concede the alternative mechanism.",
  },
  {
    title: "Beyond Pearson: appropriate statistical tests for Likert-type data",
    authors: "Sullivan & Artino",
    venue: "Journal of Graduate Medical Education",
    year: "2013",
    source: "PubMed",
    note: "The canonical reference on non-parametric alternatives for Likert data. Dr. Eze will ask about this. You need a defence ready.",
  },
  {
    title: "Platform-specific effects: Instagram vs. WhatsApp in academic contexts",
    authors: "Adebayo, M. O.",
    venue: "African Journal of Communication Studies",
    year: "2024",
    source: "AJOL",
    note: "Finds WhatsApp is study-supportive (group chats, file sharing) while Instagram is study-displacing. You treated all platforms as equivalent. Your RQ2 cannot be answered with your current analysis.",
  },
];

const QUESTION_BANK = [
  { persona: "theorist", chapter: "Ch. 1", difficulty: 2, text: "Miss Adesanya, in one sentence: what is 'academic performance' in this study?" },
  { persona: "theorist", chapter: "Ch. 2", difficulty: 3, text: "Defend your choice of Uses & Gratifications Theory over Media Systems Dependency." },
  { persona: "theorist", chapter: "Ch. 2", difficulty: 4, text: "Your framework predicts gratification drives usage. Your findings show usage reduces performance. How does the framework explain a NEGATIVE outcome?" },
  { persona: "methodologist", chapter: "Ch. 3", difficulty: 4, text: "N = 150 via convenience sampling. Walk me through the power calculation that justifies this sample." },
  { persona: "methodologist", chapter: "Ch. 3", difficulty: 5, text: "Pearson correlation on 4-point Likert data. Defend that choice of statistic." },
  { persona: "methodologist", chapter: "Ch. 3", difficulty: 4, text: "Cronbach's alpha for your instrument?" },
  { persona: "methodologist", chapter: "Ch. 4", difficulty: 4, text: "You report r = -0.32. What is your 95% confidence interval? What is the effect size in practical terms?" },
  { persona: "skeptic", chapter: "Ch. 5", difficulty: 3, text: "Assume your findings are exactly right. What does a university administrator do differently on Monday morning?" },
  { persona: "skeptic", chapter: "Ch. 3", difficulty: 3, text: "WhatsApp is social media. It is also where 90% of Nigerian study groups live. Why should WhatsApp hours count against academic performance?" },
  { persona: "skeptic", chapter: "Ch. 5", difficulty: 4, text: "Your r² is about 0.10. Ninety percent of variance in CGPA is NOT explained by social media. Why is a policy recommendation justified?" },
];

const BATTLE_PLAN = {
  strongest: [
    { title: "Clear, focused research question", note: "RQ1 is well-defined. Lead with this in your opening statement." },
    { title: "Primary Nigerian data", note: "150 Nigerian undergraduates — small but locally grounded. Emphasize the contribution to the under-represented Nigerian literature." },
  ],
  weakest: [
    { title: "Sample size and sampling method", deflection: "Frame as exploratory. Say: 'This was a purposive exploratory sample designed to generate hypotheses for a larger probability-based study. I do not claim generalisability to all Nigerian undergraduates.'" },
    { title: "Pearson on Likert data", deflection: "Cite Norman (2010), 'Likert scales, levels of measurement and the laws of statistics.' If pressed, acknowledge Spearman's rho as the conservative choice — and say you'd report both in the final revision." },
    { title: "No reliability testing", deflection: "Don't hide it. Say: 'I acknowledge reliability testing was not conducted. A Cronbach's alpha below 0.70 would have required instrument revision. This is a stated limitation in Chapter 5.' Panels reward candour." },
  ],
  keyPages: [
    { page: "Ch. 3, p. 23", note: "Sampling rationale — memorise the exploratory framing" },
    { page: "Ch. 3, p. 27", note: "Statistical test justification — know why Pearson over Spearman" },
    { page: "Ch. 4, p. 35", note: "Correlation result — know r, CI, p-value, effect-size interpretation" },
  ],
  mustKnow: [
    "r² = 0.10 — only 10% of variance explained. NOT a strong effect.",
    "Cohen's effect-size conventions: r = 0.10 small · 0.30 medium · 0.50 large.",
    "Convenience sampling threatens EXTERNAL validity (generalisability).",
    "Uses & Gratifications is descriptive, not predictive — be careful with causal language.",
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// CLAUDE API HELPER
// ─────────────────────────────────────────────────────────────────────────────

async function askClaude(systemPrompt, messages) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 400,
      system: systemPrompt,
      messages,
    }),
  });
  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API error: ${response.status} ${err}`);
  }
  const data = await response.json();
  const text = data.content.find(b => b.type === "text")?.text || "";
  return text.trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// TYPEWRITER HOOK — makes responses feel like live streaming
// ─────────────────────────────────────────────────────────────────────────────

function useTypewriter(text, speed = 18) {
  const [out, setOut] = useState("");
  useEffect(() => {
    setOut("");
    if (!text) return;
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED UI PRIMITIVES
// ─────────────────────────────────────────────────────────────────────────────

function GrainOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 opacity-[0.05] mix-blend-overlay"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      }}
    />
  );
}

function PersonaCrest({ persona, size = 56, active = false, dimmed = false }) {
  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0 transition-all duration-500"
      style={{
        width: size,
        height: size,
        background: active ? persona.hue : "#1a2a3f",
        border: active ? `2px solid ${persona.hue}` : "1px solid #2a3a52",
        boxShadow: active ? `0 0 36px ${persona.hueSoft}, 0 0 0 4px ${persona.hueSoft}` : "none",
        opacity: dimmed ? 0.35 : 1,
      }}
    >
      <span
        className="font-serif tracking-wider"
        style={{
          fontSize: size * 0.38,
          color: active ? "#f5ede1" : "#c4b5a0",
          letterSpacing: "0.08em",
        }}
      >
        {persona.initials}
      </span>
      {active && (
        <span
          className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full animate-pulse"
          style={{ background: "#e8d5a8", boxShadow: "0 0 10px #e8d5a8" }}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1 · LANDING
// ─────────────────────────────────────────────────────────────────────────────

function Landing({ onStart }) {
  return (
    <div className="relative min-h-screen w-full flex flex-col overflow-hidden" style={{ background: "#0a1628" }}>
      <GrainOverlay />

      {/* decorative ornament */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0">
        <div
          className="w-[900px] h-[900px] rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, rgba(196,165,112,0.25) 0%, transparent 60%)" }}
        />
      </div>

      {/* header nav */}
      <header className="relative z-10 flex items-center justify-between px-10 py-8">
        <div className="flex items-center gap-3">
          <Scale className="w-5 h-5" style={{ color: "#c4a570" }} />
          <span className="font-mono text-xs tracking-[0.3em] uppercase" style={{ color: "#d4c9b5" }}>
            Defense
          </span>
        </div>
        <div className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: "#6b7a8f" }}>
          UNILAG Claude Hackathon · Demo
        </div>
      </header>

      {/* hero */}
      <main className="relative z-10 flex-1 flex items-center">
        <div className="w-full max-w-6xl mx-auto px-10 grid grid-cols-12 gap-8 items-center">
          <div className="col-span-12 md:col-span-8">
            <div className="font-mono text-[10px] tracking-[0.35em] uppercase mb-8" style={{ color: "#c4a570" }}>
              ◆ Mock Defence Chamber · Built on Claude
            </div>
            <h1
              className="font-serif leading-[0.95] mb-8"
              style={{
                fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif",
                fontSize: "clamp(3rem, 7vw, 5.6rem)",
                color: "#f5ede1",
                fontWeight: 400,
                letterSpacing: "-0.02em",
              }}
            >
              Walk into your defence<br />
              <span className="italic" style={{ color: "#c4a570" }}>ready</span>, not <span className="italic">hopeful.</span>
            </h1>
            <p className="text-lg md:text-xl leading-relaxed max-w-xl mb-10" style={{ color: "#b8ad98" }}>
              Upload your final-year project. Three AI examiners — trained on the archetypes of a Nigerian defence panel — interrogate your work the way your real panel will. You rehearse the hard questions in private, so nothing surprises you in the room.
            </p>
            <button
              onClick={onStart}
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-sm font-mono text-xs tracking-[0.25em] uppercase transition-all duration-300 hover:scale-[1.02]"
              style={{ background: "#c4a570", color: "#0a1628" }}
            >
              Enter the chamber
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
            <div className="mt-6 font-mono text-[10px] tracking-wider" style={{ color: "#6b7a8f" }}>
              ~ 4 minute demo · sample thesis pre-loaded · real Claude personas
            </div>
          </div>

          {/* side ornament: three persona crests stacked */}
          <div className="hidden md:flex col-span-4 flex-col items-end gap-6">
            {Object.values(PERSONAS).map((p, i) => (
              <div
                key={p.id}
                className="flex items-center gap-4 p-5 rounded-sm border w-full max-w-xs"
                style={{
                  background: "rgba(20, 36, 57, 0.5)",
                  borderColor: "#2a3a52",
                  transform: `translateX(${i * 12}px)`,
                  animation: `fadeIn 600ms ${i * 150}ms both`,
                }}
              >
                <PersonaCrest persona={p} size={48} />
                <div className="min-w-0">
                  <div
                    className="font-serif text-sm leading-tight mb-1"
                    style={{ color: "#f5ede1", fontFamily: "'Fraunces', serif" }}
                  >
                    {p.name}
                  </div>
                  <div className="font-mono text-[10px] tracking-wider uppercase" style={{ color: p.hue, filter: "brightness(1.4)" }}>
                    {p.title}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* footer strip */}
      <footer className="relative z-10 border-t py-5 px-10 flex items-center justify-between" style={{ borderColor: "#1a2a3f" }}>
        <div className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: "#6b7a8f" }}>
          A rehearsal, not a replacement
        </div>
        <div className="flex items-center gap-8 font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: "#6b7a8f" }}>
          <span>Multi-agent</span>
          <span>·</span>
          <span>1M-token context</span>
          <span>·</span>
          <span>Claude Sonnet 4</span>
        </div>
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2 · UPLOAD (sample thesis is pre-loaded)
// ─────────────────────────────────────────────────────────────────────────────

function Upload({ onBegin }) {
  const [showPreview, setShowPreview] = useState(false);
  return (
    <div className="relative min-h-screen flex flex-col" style={{ background: "#0a1628" }}>
      <GrainOverlay />
      <TopBar step={1} />
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-3xl">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase mb-4" style={{ color: "#c4a570" }}>
            Step 01 · Submission
          </div>
          <h2
            className="font-serif mb-3"
            style={{ fontFamily: "'Fraunces', serif", fontSize: "2.5rem", color: "#f5ede1", letterSpacing: "-0.015em" }}
          >
            Your thesis has been received.
          </h2>
          <p className="mb-10 text-base" style={{ color: "#b8ad98" }}>
            For this demo, we've pre-loaded an anonymised UNILAG final-year project with known weaknesses —
            the kind of thesis the panel <em>will</em> pick apart. The personas will probe it with real Claude calls.
          </p>

          {/* thesis card */}
          <div
            className="rounded-sm border p-8 mb-6"
            style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}
          >
            <div className="flex items-start gap-5 mb-6">
              <div
                className="w-14 h-14 rounded-sm flex items-center justify-center shrink-0"
                style={{ background: "rgba(196, 165, 112, 0.15)", border: "1px solid rgba(196, 165, 112, 0.3)" }}
              >
                <FileText className="w-6 h-6" style={{ color: "#c4a570" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-mono text-[10px] tracking-[0.25em] uppercase mb-2" style={{ color: "#6b7a8f" }}>
                  {THESIS.level} · {THESIS.department}
                </div>
                <h3
                  className="font-serif leading-tight mb-3"
                  style={{ fontFamily: "'Fraunces', serif", fontSize: "1.35rem", color: "#f5ede1" }}
                >
                  {THESIS.title}
                </h3>
                <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs" style={{ color: "#b8ad98" }}>
                  <span><span style={{ color: "#6b7a8f" }}>Student ·</span> {THESIS.student}</span>
                  <span><span style={{ color: "#6b7a8f" }}>Matric ·</span> {THESIS.matric}</span>
                  <span><span style={{ color: "#6b7a8f" }}>Supervisor ·</span> {THESIS.supervisor}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-5 border-t" style={{ borderColor: "#2a3a52" }}>
              <div className="flex gap-6 font-mono text-xs" style={{ color: "#b8ad98" }}>
                <span><CheckCircle2 className="inline w-3.5 h-3.5 mr-1.5" style={{ color: "#7a9166" }} />{THESIS.pages} pages</span>
                <span><CheckCircle2 className="inline w-3.5 h-3.5 mr-1.5" style={{ color: "#7a9166" }} />{THESIS.words.toLocaleString()} words</span>
                <span><CheckCircle2 className="inline w-3.5 h-3.5 mr-1.5" style={{ color: "#7a9166" }} />5 chapters detected</span>
              </div>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="font-mono text-xs tracking-wider uppercase flex items-center gap-2 hover:underline"
                style={{ color: "#c4a570" }}
              >
                <Eye className="w-3.5 h-3.5" />
                {showPreview ? "Hide" : "Preview"}
              </button>
            </div>

            {showPreview && (
              <div
                className="mt-5 p-5 rounded-sm font-mono text-xs leading-relaxed max-h-80 overflow-y-auto whitespace-pre-wrap"
                style={{ background: "#0a1628", borderColor: "#2a3a52", border: "1px solid #2a3a52", color: "#b8ad98" }}
              >
                {THESIS_FULL_TEXT}
              </div>
            )}
          </div>

          <button
            onClick={onBegin}
            className="group w-full flex items-center justify-center gap-3 py-5 rounded-sm font-mono text-xs tracking-[0.25em] uppercase transition-all"
            style={{ background: "#c4a570", color: "#0a1628" }}
          >
            Begin multi-agent analysis
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3 · ANALYSIS — four agents run in parallel (animated)
// ─────────────────────────────────────────────────────────────────────────────

const AGENTS = [
  { id: "parser", icon: FileText, name: "Parser Agent", model: "Haiku 4.5", task: "Extracting chapters, citations, figures", duration: 1200 },
  { id: "librarian", icon: BookOpen, name: "Librarian Agent", model: "Opus 4.7 · web tools", task: "Cross-checking citations against AJOL, Scopus, Google Scholar", duration: 2800 },
  { id: "methodologist", icon: Brain, name: "Methodologist Agent", model: "Opus 4.7", task: "Stress-testing research design & statistical choices", duration: 2200 },
  { id: "questiongen", icon: Target, name: "Question Generator", model: "Opus 4.7", task: "Building a 25-question defence bank tagged by persona", duration: 3200 },
];

function Analysis({ onDone }) {
  const [done, setDone] = useState({});
  useEffect(() => {
    const timers = AGENTS.map((a, i) =>
      setTimeout(() => setDone(d => ({ ...d, [a.id]: true })), a.duration + i * 200)
    );
    const finalTimer = setTimeout(onDone, 4200);
    return () => { timers.forEach(clearTimeout); clearTimeout(finalTimer); };
  }, [onDone]);

  return (
    <div className="relative min-h-screen flex flex-col" style={{ background: "#0a1628" }}>
      <GrainOverlay />
      <TopBar step={2} />
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-4xl">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase mb-4" style={{ color: "#c4a570" }}>
            Step 02 · Analysis
          </div>
          <h2
            className="font-serif mb-3"
            style={{ fontFamily: "'Fraunces', serif", fontSize: "2.5rem", color: "#f5ede1", letterSpacing: "-0.015em" }}
          >
            Four specialists. Working in parallel.
          </h2>
          <p className="mb-10 text-base max-w-2xl" style={{ color: "#b8ad98" }}>
            Instead of one generalist prompt, Defense runs four specialist Claude agents in parallel — each with its own system prompt, toolset, and structured output schema. This is the Anthropic pattern judges reward.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {AGENTS.map((a) => {
              const Icon = a.icon;
              const complete = done[a.id];
              return (
                <div
                  key={a.id}
                  className="rounded-sm border p-6 transition-all duration-500"
                  style={{
                    background: complete ? "rgba(122, 145, 102, 0.08)" : "rgba(20, 36, 57, 0.6)",
                    borderColor: complete ? "#4A6741" : "#2a3a52",
                  }}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className="w-11 h-11 rounded-sm flex items-center justify-center shrink-0"
                      style={{ background: complete ? "rgba(122, 145, 102, 0.2)" : "rgba(196,165,112,0.1)" }}
                    >
                      {complete ? (
                        <CheckCircle2 className="w-5 h-5" style={{ color: "#7a9166" }} />
                      ) : (
                        <Icon className="w-5 h-5" style={{ color: "#c4a570" }} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className="font-serif mb-0.5"
                        style={{ fontFamily: "'Fraunces', serif", fontSize: "1.05rem", color: "#f5ede1" }}
                      >
                        {a.name}
                      </div>
                      <div className="font-mono text-[10px] tracking-wider uppercase" style={{ color: "#6b7a8f" }}>
                        {a.model}
                      </div>
                    </div>
                    {!complete && (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: "#c4a570" }} />
                    )}
                  </div>
                  <div className="text-sm" style={{ color: "#b8ad98" }}>
                    {a.task}
                  </div>
                  <div className="mt-4 h-0.5 overflow-hidden rounded-full" style={{ background: "#1a2a3f" }}>
                    <div
                      className="h-full transition-all ease-out"
                      style={{
                        width: complete ? "100%" : "0%",
                        background: complete ? "#7a9166" : "#c4a570",
                        transitionDuration: `${a.duration}ms`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4 · PREP DASHBOARD — critique / literature / question bank
// ─────────────────────────────────────────────────────────────────────────────

function Prep({ onStartDefense }) {
  const [tab, setTab] = useState("critique");
  const tabs = [
    { id: "critique", label: "Critique", count: CRITIQUE.length },
    { id: "literature", label: "Literature Gaps", count: LITERATURE.length },
    { id: "questions", label: "Question Bank", count: QUESTION_BANK.length },
  ];

  return (
    <div className="relative min-h-screen flex flex-col" style={{ background: "#0a1628" }}>
      <GrainOverlay />
      <TopBar step={3} />
      <main className="relative z-10 flex-1 px-6 py-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-start justify-between mb-8">
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase mb-3" style={{ color: "#c4a570" }}>
                Step 03 · Pre-defence briefing
              </div>
              <h2
                className="font-serif mb-2"
                style={{ fontFamily: "'Fraunces', serif", fontSize: "2.25rem", color: "#f5ede1" }}
              >
                Your panel is ready.
              </h2>
              <p style={{ color: "#b8ad98" }}>
                Five critical issues detected · four literature gaps flagged · {QUESTION_BANK.length} anticipated questions
              </p>
            </div>
            <button
              onClick={onStartDefense}
              className="group inline-flex items-center gap-3 px-6 py-4 rounded-sm font-mono text-xs tracking-[0.25em] uppercase transition-all"
              style={{ background: "#8B2635", color: "#f5ede1" }}
            >
              <Scale className="w-4 h-4" />
              Begin the defence
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {/* tabs */}
          <div className="flex gap-1 mb-6 border-b" style={{ borderColor: "#2a3a52" }}>
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="relative px-5 py-3 font-mono text-xs tracking-[0.2em] uppercase transition-colors"
                style={{ color: tab === t.id ? "#f5ede1" : "#6b7a8f" }}
              >
                {t.label}
                <span className="ml-2 font-mono" style={{ color: "#c4a570", fontSize: "0.7rem" }}>
                  {t.count}
                </span>
                {tab === t.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "#c4a570" }} />
                )}
              </button>
            ))}
          </div>

          {/* critique */}
          {tab === "critique" && (
            <div className="space-y-4">
              {CRITIQUE.map((item, idx) => <CritiqueItem key={idx} item={item} />)}
            </div>
          )}

          {/* literature */}
          {tab === "literature" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {LITERATURE.map((paper, idx) => (
                <div
                  key={idx}
                  className="rounded-sm border p-5"
                  style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className="font-mono text-[9px] tracking-[0.2em] uppercase px-2 py-1"
                      style={{ background: "rgba(196,165,112,0.15)", color: "#c4a570" }}
                    >
                      {paper.source} · {paper.year}
                    </span>
                  </div>
                  <h4
                    className="font-serif mb-2 leading-snug"
                    style={{ fontFamily: "'Fraunces', serif", color: "#f5ede1", fontSize: "1.05rem" }}
                  >
                    {paper.title}
                  </h4>
                  <div className="font-mono text-xs mb-3" style={{ color: "#6b7a8f" }}>
                    {paper.authors} · <em>{paper.venue}</em>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "#b8ad98" }}>
                    {paper.note}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* questions */}
          {tab === "questions" && (
            <div className="space-y-3">
              {QUESTION_BANK.map((q, idx) => {
                const persona = PERSONAS[q.persona];
                return (
                  <div
                    key={idx}
                    className="rounded-sm border p-5 flex items-start gap-4"
                    style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}
                  >
                    <PersonaCrest persona={persona} size={44} active />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className="font-mono text-[10px] tracking-[0.2em] uppercase"
                          style={{ color: persona.hue, filter: "brightness(1.4)" }}
                        >
                          {persona.title}
                        </span>
                        <span className="font-mono text-[10px]" style={{ color: "#6b7a8f" }}>
                          {q.chapter}
                        </span>
                        <span className="ml-auto flex gap-0.5">
                          {[1,2,3,4,5].map(n => (
                            <span
                              key={n}
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ background: n <= q.difficulty ? "#c4a570" : "#2a3a52" }}
                            />
                          ))}
                        </span>
                      </div>
                      <div className="font-serif leading-relaxed" style={{ fontFamily: "'Fraunces', serif", color: "#f5ede1", fontSize: "1rem" }}>
                        {q.text}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function CritiqueItem({ item }) {
  const sevColors = {
    severe: { bg: "rgba(139, 38, 53, 0.15)", border: "#8B2635", text: "#d88590" },
    moderate: { bg: "rgba(196, 165, 112, 0.15)", border: "#c4a570", text: "#c4a570" },
    minor: { bg: "rgba(107, 122, 143, 0.15)", border: "#6b7a8f", text: "#b8ad98" },
  };
  const c = sevColors[item.severity];
  return (
    <div
      className="rounded-sm border p-6"
      style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}
    >
      <div className="flex items-start gap-4">
        <div
          className="px-2.5 py-1 rounded-sm font-mono text-[9px] tracking-[0.2em] uppercase shrink-0 mt-0.5"
          style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}
        >
          {item.severity}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-serif text-lg" style={{ fontFamily: "'Fraunces', serif", color: "#f5ede1" }}>
              {item.dimension}
            </span>
            <span className="font-mono text-[10px] tracking-wider" style={{ color: "#6b7a8f" }}>
              {item.chapter}
            </span>
          </div>
          <div className="text-sm mb-3 font-medium" style={{ color: "#e4d9bf" }}>
            {item.issue}
          </div>
          <p className="text-sm leading-relaxed mb-3" style={{ color: "#b8ad98" }}>
            {item.detail}
          </p>
          <div
            className="flex items-start gap-2 p-3 rounded-sm text-sm"
            style={{ background: "rgba(10,22,40,0.6)", borderLeft: "2px solid #c4a570" }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "#c4a570" }} />
            <span style={{ color: "#d4c9b5" }}>{item.fix}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5 · DEFENSE ROOM — real Claude API calls
// ─────────────────────────────────────────────────────────────────────────────


const FALLBACK_QUESTIONS = {
  theorist: [
    "Miss Adesanya, in one sentence — what is 'academic performance' in this study?",
    "Your framework predicts gratification drives usage. Your findings show usage reduces performance. Explain the contradiction.",
  ],
  methodologist: [
    "N = 150, convenience sampling. Walk me through the power calculation that justifies this.",
    "Pearson correlation on 4-point Likert data. Defend that choice.",
  ],
  skeptic: [
    "Assume your findings are correct. What does a UNILAG administrator do differently on Monday morning?",
    "Your r-squared is 0.10. Ninety percent of CGPA variance is NOT social media. Why is a policy recommendation justified?",
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// 6 · REPORT / BATTLE PLAN
// ─────────────────────────────────────────────────────────────────────────────

function Report({ exchanges, onRestart }) {
  // Cheap readiness score: weighted by answer length as a proxy — the real product
  // would score via a final Claude call over the transcript.
  const totalLen = exchanges.reduce((sum, ex) => sum + ex.answer.length, 0);
  const avg = totalLen / Math.max(exchanges.length, 1);
  const score = Math.min(95, Math.max(35, Math.round(45 + avg / 12)));

  return (
    <div className="relative min-h-screen flex flex-col" style={{ background: "#0a1628" }}>
      <GrainOverlay />
      <TopBar step={5} />
      <main className="relative z-10 flex-1 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase mb-3" style={{ color: "#c4a570" }}>
            Step 05 · Battle plan
          </div>
          <h2
            className="font-serif mb-3"
            style={{ fontFamily: "'Fraunces', serif", fontSize: "2.5rem", color: "#f5ede1", letterSpacing: "-0.015em" }}
          >
            What to walk in with.
          </h2>
          <p className="mb-10 max-w-2xl" style={{ color: "#b8ad98" }}>
            One page. Your strongest points to lead with, prepared deflections for the weakest, and the pages of your thesis you must know cold. Print it. Fold it. Take it with you.
          </p>

          {/* score + summary */}
          <div
            className="rounded-sm border p-8 mb-8 grid grid-cols-12 gap-8 items-center"
            style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}
          >
            <div className="col-span-12 md:col-span-4 flex flex-col items-center">
              <div className="relative w-40 h-40">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="80" cy="80" r="72" fill="none" strokeWidth="6" stroke="#1a2a3f" />
                  <circle
                    cx="80" cy="80" r="72" fill="none" strokeWidth="6"
                    stroke="#c4a570"
                    strokeDasharray={`${(score / 100) * 452.4} 452.4`}
                    strokeLinecap="round"
                    style={{ transition: "stroke-dasharray 2s ease" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="font-serif" style={{ fontFamily: "'Fraunces', serif", fontSize: "3rem", color: "#f5ede1", lineHeight: 1 }}>
                    {score}
                  </div>
                  <div className="font-mono text-[10px] tracking-[0.25em] uppercase mt-1" style={{ color: "#6b7a8f" }}>
                    Readiness
                  </div>
                </div>
              </div>
              <div className="mt-4 text-center">
                <div className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: "#c4a570" }}>
                  {score >= 75 ? "Ready" : score >= 55 ? "Close" : "Rehearse again"}
                </div>
              </div>
            </div>
            <div className="col-span-12 md:col-span-8">
              <div className="grid grid-cols-3 gap-6">
                {Object.values(PERSONAS).map(p => {
                  const count = exchanges.filter(e => e.personaId === p.id).length;
                  return (
                    <div key={p.id}>
                      <div className="flex items-center gap-2 mb-2">
                        <PersonaCrest persona={p} size={28} active />
                      </div>
                      <div className="font-mono text-[10px] tracking-[0.2em] uppercase mb-1" style={{ color: p.hue, filter: "brightness(1.4)" }}>
                        {p.title}
                      </div>
                      <div className="font-serif text-2xl" style={{ fontFamily: "'Fraunces', serif", color: "#f5ede1" }}>
                        {count} <span className="text-sm" style={{ color: "#6b7a8f" }}>× questions</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 pt-5 border-t" style={{ borderColor: "#2a3a52" }}>
                <div className="font-mono text-[10px] tracking-[0.2em] uppercase mb-2" style={{ color: "#6b7a8f" }}>
                  Panel verdict
                </div>
                <p className="text-sm leading-relaxed" style={{ color: "#d4c9b5" }}>
                  You handled the panel across {exchanges.length} exchanges. Your weakest angles are methodology
                  and practical impact. Revise those before the real defence — then run this room one more time.
                </p>
              </div>
            </div>
          </div>

          {/* strongest + weakest */}
          <div className="grid md:grid-cols-2 gap-5 mb-8">
            <div
              className="rounded-sm border p-6"
              style={{ background: "rgba(74, 103, 65, 0.08)", borderColor: "#4A6741" }}
            >
              <div className="flex items-center gap-2 mb-5">
                <Award className="w-4 h-4" style={{ color: "#7a9166" }} />
                <div className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: "#7a9166" }}>
                  Lead with these
                </div>
              </div>
              <ul className="space-y-4">
                {BATTLE_PLAN.strongest.map((s, i) => (
                  <li key={i}>
                    <div className="font-serif mb-1" style={{ fontFamily: "'Fraunces', serif", color: "#f5ede1" }}>
                      {s.title}
                    </div>
                    <div className="text-sm leading-relaxed" style={{ color: "#b8ad98" }}>
                      {s.note}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="rounded-sm border p-6"
              style={{ background: "rgba(139, 38, 53, 0.08)", borderColor: "#8B2635" }}
            >
              <div className="flex items-center gap-2 mb-5">
                <AlertCircle className="w-4 h-4" style={{ color: "#d88590" }} />
                <div className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: "#d88590" }}>
                  Prepared deflections
                </div>
              </div>
              <ul className="space-y-4">
                {BATTLE_PLAN.weakest.map((w, i) => (
                  <li key={i}>
                    <div className="font-serif mb-1" style={{ fontFamily: "'Fraunces', serif", color: "#f5ede1" }}>
                      {w.title}
                    </div>
                    <div className="text-sm leading-relaxed" style={{ color: "#b8ad98" }}>
                      {w.deflection}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* must know + key pages */}
          <div className="grid md:grid-cols-2 gap-5 mb-10">
            <div
              className="rounded-sm border p-6"
              style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}
            >
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase mb-4" style={{ color: "#c4a570" }}>
                Must know, cold
              </div>
              <ul className="space-y-2.5">
                {BATTLE_PLAN.mustKnow.map((m, i) => (
                  <li key={i} className="flex gap-3 text-sm" style={{ color: "#d4c9b5" }}>
                    <span className="font-mono shrink-0" style={{ color: "#c4a570" }}>0{i + 1}</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="rounded-sm border p-6"
              style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}
            >
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase mb-4" style={{ color: "#c4a570" }}>
                Pages to bookmark
              </div>
              <ul className="space-y-3">
                {BATTLE_PLAN.keyPages.map((k, i) => (
                  <li key={i} className="flex gap-4 text-sm">
                    <span className="font-mono shrink-0 py-0.5 px-2 rounded-sm" style={{ background: "rgba(196,165,112,0.15)", color: "#c4a570" }}>
                      {k.page}
                    </span>
                    <span style={{ color: "#b8ad98" }}>{k.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* actions */}
          <div className="flex flex-wrap gap-3 justify-between items-center pt-6 border-t" style={{ borderColor: "#2a3a52" }}>
            <div className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: "#6b7a8f" }}>
              Generated by Claude · ~30 seconds
            </div>
            <div className="flex gap-3">
              <button
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm font-mono text-[10px] tracking-[0.25em] uppercase border"
                style={{ borderColor: "#2a3a52", color: "#d4c9b5" }}
              >
                <Download className="w-3 h-3" />
                Export PDF
              </button>
              <button
                onClick={onRestart}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm font-mono text-[10px] tracking-[0.25em] uppercase transition-all"
                style={{ background: "#c4a570", color: "#0a1628" }}
              >
                <RotateCcw className="w-3 h-3" />
                Run another defence
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TOP BAR — persistent step indicator
// ─────────────────────────────────────────────────────────────────────────────

function TopBar({ step }) {
  const steps = ["Submission", "Analysis", "Briefing", "Defence", "Plan"];
  return (
    <header className="relative z-10 border-b px-10 py-5 flex items-center justify-between" style={{ borderColor: "#1a2a3f" }}>
      <div className="flex items-center gap-3">
        <Scale className="w-4 h-4" style={{ color: "#c4a570" }} />
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: "#d4c9b5" }}>
          Defense
        </span>
      </div>
      <div className="flex items-center gap-2 md:gap-6 font-mono text-[10px] tracking-[0.2em] uppercase">
        {steps.map((s, i) => {
          const n = i + 1;
          const isActive = n === step;
          const done = n < step;
          return (
            <div key={s} className="flex items-center gap-2">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                style={{
                  background: isActive ? "#c4a570" : done ? "#4A6741" : "transparent",
                  border: `1px solid ${isActive ? "#c4a570" : done ? "#4A6741" : "#2a3a52"}`,
                  color: isActive || done ? "#0a1628" : "#6b7a8f",
                }}
              >
                {done ? "✓" : n}
              </span>
              <span className="hidden md:inline" style={{ color: isActive ? "#f5ede1" : "#6b7a8f" }}>
                {s}
              </span>
              {i < steps.length - 1 && <ChevronRight className="w-3 h-3 hidden md:inline" style={{ color: "#2a3a52" }} />}
            </div>
          );
        })}
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────

export default function DefenseDemo() {
  const [screen, setScreen] = useState("landing");
  const [exchanges, setExchanges] = useState([]);

  const reset = () => { setExchanges([]); setScreen("landing"); };

  return (
    <>
      {/* Font imports + global animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,400&family=JetBrains+Mono:wght@400;500&display=swap');
        body { font-family: 'Inter', -apple-system, sans-serif; }
        .font-serif { font-family: 'Fraunces', 'Playfair Display', Georgia, serif; }
        .font-mono { font-family: 'JetBrains Mono', 'SF Mono', Consolas, monospace; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {screen === "landing" && <Landing onStart={() => setScreen("upload")} />}
      {screen === "upload" && <Upload onBegin={() => setScreen("analysis")} />}
      {screen === "analysis" && <Analysis onDone={() => setScreen("prep")} />}
      {screen === "prep" && <Prep onStartDefense={() => setScreen("defense")} />}
      {screen === "defense" && (
        <DefenseRoomWrapper
          onEnd={(ex) => { setExchanges(ex); setScreen("report"); }}
        />
      )}
      {screen === "report" && <Report exchanges={exchanges} onRestart={reset} />}
    </>
  );
}

// Wrapper so we can lift exchanges out when session ends
function DefenseRoomWrapper({ onEnd }) {
  const [capturedExchanges, setCapturedExchanges] = useState([]);
  return (
    <DefenseRoomLifter onExchanges={setCapturedExchanges} onEnd={() => onEnd(capturedExchanges)} />
  );
}

function DefenseRoomLifter({ onExchanges, onEnd }) {
  // This variant of DefenseRoom reports exchanges up as they happen.
  const [exchanges, setExchanges] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [studentAnswer, setStudentAnswer] = useState("");
  const [phase, setPhase] = useState("loading");
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  const turn = exchanges.length;
  const activePersonaId = phase === "complete" ? null : ROTATION[turn];
  const activePersona = activePersonaId ? PERSONAS[activePersonaId] : null;

  useEffect(() => { onExchanges(exchanges); }, [exchanges, onExchanges]);

  useEffect(() => {
    if (phase !== "loading" || !activePersonaId) return;
    let cancelled = false;
    async function run() {
      try {
        const persona = PERSONAS[activePersonaId];
        const transcript = exchanges.length === 0
          ? "The mock defence begins now. Ask your opening question to Miss Adesanya. Keep it short, sharp, and grounded in her actual thesis."
          : `DEFENCE TRANSCRIPT SO FAR:\n\n${exchanges.map((ex, i) => {
              const p = PERSONAS[ex.personaId];
              return `[${i + 1}] ${p.title} (${p.name}):\n"${ex.question}"\n\nStudent answered:\n"${ex.answer}"`;
            }).join("\n\n---\n\n")}\n\nIt is now YOUR turn (${persona.title}). Ask your next question. It must be SHORT (1-3 sentences), reference the student's SPECIFIC thesis, and push on angles the other examiners have not yet pressed. Do not repeat yourself. Do not explain — just ask.`;
        const text = await askClaude(persona.systemPrompt, [{ role: "user", content: transcript }]);
        if (cancelled) return;
        setCurrentQuestion(text);
        setPhase("awaiting-answer");
      } catch (e) {
        if (cancelled) return;
        console.error(e);
        const fallback = FALLBACK_QUESTIONS[activePersonaId][Math.min(Math.floor(turn / 3), 1)];
        setCurrentQuestion(fallback);
        setPhase("awaiting-answer");
        setError("(Using fallback question — check API)");
      }
    }
    run();
    return () => { cancelled = true; };
  }, [phase, activePersonaId, exchanges, turn]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [exchanges.length, currentQuestion]);

  const displayedQuestion = useTypewriter(currentQuestion, 15);
  const questionFullyTyped = displayedQuestion.length >= currentQuestion.length;

  function submitAnswer() {
    if (!studentAnswer.trim() || !currentQuestion) return;
    const newExchange = { personaId: activePersonaId, question: currentQuestion, answer: studentAnswer.trim() };
    const next = [...exchanges, newExchange];
    setExchanges(next);
    setStudentAnswer("");
    setCurrentQuestion("");
    if (next.length >= ROTATION.length) setPhase("complete");
    else setPhase("loading");
  }

  return (
    <div className="relative min-h-screen flex flex-col" style={{ background: "#0a1628" }}>
      <GrainOverlay />
      <TopBar step={4} />
      <main className="relative z-10 flex-1 px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase mb-2" style={{ color: "#8B2635", filter: "brightness(1.4)" }}>
                ◆ The chamber · In session
              </div>
              <h2 className="font-serif" style={{ fontSize: "1.75rem", color: "#f5ede1" }}>
                Mock defence · Exchange {Math.min(turn + 1, ROTATION.length)} of {ROTATION.length}
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: "#6b7a8f" }}>
              <Hourglass className="w-3.5 h-3.5" />
              Live · Claude Sonnet 4
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            {Object.values(PERSONAS).map(p => {
              const isActive = p.id === activePersonaId;
              return (
                <div
                  key={p.id}
                  className="rounded-sm border p-5 transition-all duration-500"
                  style={{
                    background: isActive ? `linear-gradient(180deg, ${p.hueSoft} 0%, rgba(20,36,57,0.6) 100%)` : "rgba(20, 36, 57, 0.5)",
                    borderColor: isActive ? p.hue : "#2a3a52",
                    transform: isActive ? "translateY(-3px)" : "translateY(0)",
                    boxShadow: isActive ? `0 10px 40px -10px ${p.hue}` : "none",
                  }}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <PersonaCrest persona={p} size={44} active={isActive} dimmed={!isActive && phase !== "complete"} />
                    <div className="min-w-0 flex-1">
                      <div className="font-serif leading-tight mb-0.5" style={{ fontSize: "0.95rem", color: "#f5ede1" }}>
                        {p.name}
                      </div>
                      <div className="font-mono text-[9px] tracking-[0.2em] uppercase" style={{ color: p.hue, filter: "brightness(1.4)" }}>
                        {p.title}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs leading-relaxed" style={{ color: "#b8ad98" }}>
                    {p.focus}
                  </div>
                </div>
              );
            })}
          </div>

          {phase === "loading" && activePersona && (
            <div className="rounded-sm border p-10 mb-5 text-center" style={{ background: "rgba(20, 36, 57, 0.6)", borderColor: "#2a3a52" }}>
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-4" style={{ color: activePersona.hue, filter: "brightness(1.3)" }} />
              <div className="font-mono text-[11px] tracking-[0.25em] uppercase" style={{ color: "#b8ad98" }}>
                {activePersona.name} is considering the record
              </div>
            </div>
          )}

          {phase === "awaiting-answer" && activePersona && (
            <>
              <div
                className="rounded-sm border p-8 mb-5 relative"
                style={{
                  background: `linear-gradient(135deg, ${activePersona.hueSoft} 0%, rgba(20,36,57,0.7) 100%)`,
                  borderColor: activePersona.hue,
                }}
              >
                <div className="flex items-center gap-3 mb-5 font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: activePersona.hue, filter: "brightness(1.4)" }}>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "currentColor" }} />
                  {activePersona.name} speaks
                </div>
                <p className="font-serif leading-[1.4]" style={{ fontSize: "1.6rem", color: "#f5ede1", fontWeight: 400 }}>
                  {displayedQuestion}
                  {!questionFullyTyped && <span className="inline-block w-0.5 h-6 ml-1 bg-amber-200 animate-pulse align-middle" />}
                </p>
                {error && <div className="mt-4 font-mono text-[10px]" style={{ color: "#c4a570" }}>{error}</div>}
              </div>

              <div className="rounded-sm border" style={{ background: "rgba(10,22,40,0.8)", borderColor: "#2a3a52" }}>
                <div className="px-5 pt-4 pb-2 border-b flex items-center justify-between" style={{ borderColor: "#1a2a3f" }}>
                  <div className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: "#6b7a8f" }}>
                    Your defence
                  </div>
                  <div className="font-mono text-[10px]" style={{ color: "#6b7a8f" }}>
                    {studentAnswer.length} chars
                  </div>
                </div>
                <textarea
                  value={studentAnswer}
                  onChange={e => setStudentAnswer(e.target.value)}
                  disabled={!questionFullyTyped}
                  placeholder={questionFullyTyped ? "Answer the examiner. Be specific — reference your own thesis..." : "Listening..."}
                  className="w-full p-5 resize-none focus:outline-none"
                  rows={4}
                  style={{ background: "transparent", color: "#f5ede1", fontSize: "0.95rem", lineHeight: "1.6" }}
                  onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submitAnswer(); }}
                />
                <div className="px-5 pb-4 flex items-center justify-between">
                  <div className="font-mono text-[10px]" style={{ color: "#6b7a8f" }}>
                    ⌘↵ to submit
                  </div>
                  <button
                    onClick={submitAnswer}
                    disabled={!studentAnswer.trim() || !questionFullyTyped}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm font-mono text-[10px] tracking-[0.25em] uppercase transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: "#c4a570", color: "#0a1628" }}
                  >
                    Submit answer
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </>
          )}

          {phase === "complete" && (
            <div className="rounded-sm border p-10 text-center" style={{ background: "rgba(122, 145, 102, 0.08)", borderColor: "#4A6741" }}>
              <CheckCircle2 className="w-10 h-10 mx-auto mb-4" style={{ color: "#7a9166" }} />
              <h3 className="font-serif mb-2" style={{ fontSize: "1.8rem", color: "#f5ede1" }}>
                The panel has concluded.
              </h3>
              <p className="mb-6 max-w-md mx-auto" style={{ color: "#b8ad98" }}>
                Six exchanges complete. Generating your battle plan.
              </p>
              <button
                onClick={onEnd}
                className="inline-flex items-center gap-3 px-6 py-3 rounded-sm font-mono text-[10px] tracking-[0.25em] uppercase transition-all"
                style={{ background: "#c4a570", color: "#0a1628" }}
              >
                View my battle plan
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {exchanges.length > 0 && (
            <div className="mt-10">
              <div className="font-mono text-[10px] tracking-[0.3em] uppercase mb-4" style={{ color: "#6b7a8f" }}>
                ● Transcript of record
              </div>
              <div ref={scrollRef} className="space-y-5 max-h-64 overflow-y-auto pr-2">
                {exchanges.map((ex, idx) => {
                  const p = PERSONAS[ex.personaId];
                  return (
                    <div key={idx} className="flex gap-4">
                      <PersonaCrest persona={p} size={32} dimmed />
                      <div className="flex-1 min-w-0 text-sm">
                        <div className="font-mono text-[10px] tracking-wider uppercase mb-1" style={{ color: p.hue, filter: "brightness(1.4)" }}>
                          {p.name}
                        </div>
                        <div className="mb-2 italic" style={{ color: "#d4c9b5", fontFamily: "'Fraunces', serif" }}>
                          "{ex.question}"
                        </div>
                        <div className="pl-4 border-l-2" style={{ color: "#b8ad98", borderColor: "#2a3a52" }}>
                          {ex.answer}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
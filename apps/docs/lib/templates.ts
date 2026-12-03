// Starter: built on Proto-Lab, clone it and build on it.
// Reference: a snapshot of past work with its own styling. Read it for
// patterns worth turning into CapTech blocks; don't copy its CSS.
export type TemplateKind = "starter" | "reference"

export const KINDS: Record<TemplateKind, { label: string; meaning: string }> = {
  starter: { label: "Starter", meaning: "Built on Proto-Lab. Clone it and build on it." },
  reference: { label: "Reference", meaning: "Past work with its own styling. Read it for patterns; don't copy its CSS." },
}

export type Template = {
  slug: string
  kind: TemplateKind
  title: string
  description: string
  image: string
  stack: string[]
  inside: { title: string; description: string }[]
  run: string
  repo: string
  /** Deployed copy, if there is one (Showcase apps sit behind CapTech SSO). */
  demo?: string
  note: string
  source: { label: string; href: string; ref: string }
  intake: {
    contributors: string
    clientBrand: string | null
    /** Patterns worth turning into Proto-Lab blocks; `block` once one exists. */
    harvest: { label: string; block?: string }[]
  }
}

export const templates: Template[] = [
  {
    slug: "huntington-capital-markets",
    kind: "reference",
    title: "Huntington Capital Markets AI",
    description:
      "A banker's daily workspace for sponsor coverage: ranked deal signals, briefings, sponsor matching and an AI assistant, built for a client offsite demo.",
    image: "/templates/huntington-capital-markets.jpg",
    stack: ["Python", "Flask", "Claude on Bedrock", "Docker"],
    demo: "https://huntington-cm-ai-v2.showcase.captechventures.com",
    inside: [
      { title: "Sponsor briefing", description: "Call prep packs assembled from CRM, filings and market data." },
      { title: "Bolt-on scout", description: "Matches founder owned clients to private equity add-on themes." },
      { title: "Opportunity scanner", description: "Ranked deal signals with fee estimates and confidence." },
      { title: "Leadership view", description: "Pipeline and coverage roll-up for the division head." },
    ],
    repo: "https://github.com/captechconsulting/Proto-Lab-Design-System/tree/shadcn-foundation/templates/huntington-capital-markets",
    run: "cd templates/huntington-capital-markets\npython3 -m venv .venv\n.venv/bin/pip install -r requirements.txt\n./start.sh",
    note: "Runs at localhost:5000. AI sections need the bedrock-claude AWS profile or an ANTHROPIC_API_KEY; without them the page loads with fallback content.",
    source: {
      label: "njewell2/huntington-capital-markets-demo",
      href: "https://github.com/njewell2/huntington-capital-markets-demo/tree/Pauls_POC",
      ref: "Pauls_POC @ 8b48fe8",
    },
    intake: {
      contributors: "Steve Sutanto, Nathan Jewell, Paul Given, Genie Donnelly and others",
      clientBrand: "Huntington (own green palette, DM Sans and Source Serif)",
      harvest: [
        { label: "Ranked signal cards with filter, sort and group", block: "signal-feed" },
        { label: "Two-way match with explainable scores", block: "match-finder" },
        { label: "Docked AI assistant", block: "ai-agent" },
        { label: "Greeting hero with KPI strip" },
        { label: "AI briefing with sources" },
      ],
    },
  },
  {
    slug: "cx-ai-events",
    kind: "reference",
    title: "CX + AI Show & Tell",
    description:
      "A landing page for a monthly CX and AI event series where presenters prototype customer experience ideas live with Claude Code.",
    image: "/templates/cx-ai-events.jpg",
    stack: ["Vite", "React", "CapTech brand assets"],
    inside: [
      { title: "Event hero", description: "Headline, primary action and a when, how long, where strip with brand icons." },
      { title: "Session list", description: "Track filter in the URL, saved seats that persist, calendar file download." },
      { title: "Prompt to prototype", description: "Animated Claude Code replay for three sample CX ideas." },
      { title: "Pitch an idea", description: "Validated form with a personal list you can withdraw from, plus undo." },
    ],
    repo: "https://github.com/captechconsulting/Proto-Lab-Design-System/tree/shadcn-foundation/templates/cx-ai-events",
    run: "cd templates/cx-ai-events\nnpm install\nnpm run dev",
    note: "Runs at localhost:5173. Session details are placeholders in src/sessionsData.js; the pitch form saves to the browser only.",
    source: {
      label: "Built in this repo",
      href: "https://github.com/captechconsulting/Proto-Lab-Design-System/tree/shadcn-foundation/templates/cx-ai-events",
      ref: "2026-12-03",
    },
    intake: {
      contributors: "Steve Sutanto, built with Claude Code",
      clientBrand: null,
      harvest: [
        { label: "Session list with track filter and saved state" },
        { label: "Animated terminal replay for AI demos" },
        { label: "Form with inline validation and withdrawable submissions" },
        { label: "Undo toast" },
      ],
    },
  },
]

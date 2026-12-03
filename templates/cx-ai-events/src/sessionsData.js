// Placeholder event content. Swap titles, dates and hosts for the real series.
export const TRACKS = [
  { id: 'all', label: 'All sessions' },
  { id: 'agentic', label: 'Agentic CX' },
  { id: 'service', label: 'Service design' },
  { id: 'research', label: 'Research ops' },
  { id: 'voc', label: 'Voice of customer' },
];

export const SESSIONS = [
  {
    id: 's1',
    start: '2027-01-14T12:00:00-05:00',
    end: '2027-01-14T12:45:00-05:00',
    track: 'agentic',
    title: 'Proactive service: reaching customers before they call',
    summary:
      'Watch a delay alert flow go from a sticky note to a clickable prototype, with Claude Code writing the copy, logic and screens in one sitting.',
    host: 'CX Strategy',
  },
  {
    id: 's2',
    start: '2027-02-11T12:00:00-05:00',
    end: '2027-02-11T12:45:00-05:00',
    track: 'service',
    title: 'Journey maps that turn into working prototypes',
    summary:
      'Feed a service blueprint to Claude Code and walk away with a navigable flow your client can test the same week.',
    host: 'Service Design',
  },
  {
    id: 's3',
    start: '2027-03-11T12:00:00-05:00',
    end: '2027-03-11T12:45:00-05:00',
    track: 'research',
    title: 'Synthesizing 200 interviews in an afternoon',
    summary:
      'A live look at tagging, theming and quote pulling at scale, plus where a human researcher still makes the call.',
    host: 'Design Research',
  },
  {
    id: 's4',
    start: '2027-04-08T12:00:00-04:00',
    end: '2027-04-08T12:45:00-04:00',
    track: 'voc',
    title: 'Voice of customer dashboards, prompted instead of built',
    summary:
      'Turn raw survey verbatims into a living insight board, then iterate on it with the audience in the room.',
    host: 'Data and Analytics',
  },
  {
    id: 's5',
    start: '2027-05-13T12:00:00-04:00',
    end: '2027-05-13T12:45:00-04:00',
    track: 'agentic',
    title: 'Agent handoffs that still feel human',
    summary:
      'Prototype the moment an AI assistant passes a frustrated customer to a person, and test three versions side by side.',
    host: 'Contact Center CX',
  },
];

export const PROMPTS = [
  {
    id: 'delay',
    label: 'Delay alert for travelers',
    prompt: 'Prototype a proactive delay alert that rebooks a traveler in two taps',
    steps: [
      'Reading journey-map.pdf and 14 support transcripts',
      'Drafting alert copy in three tones',
      'Building rebook flow: alert, options, confirmation',
      'Adding empty, error and offline states',
    ],
    result: 'Prototype ready at localhost:5173/delay-alert',
  },
  {
    id: 'claims',
    label: 'Claims status, explained',
    prompt: 'Turn our claims status codes into plain language a member understands',
    steps: [
      'Mapping 38 internal status codes',
      'Rewriting each one at a grade 6 reading level',
      'Generating a status tracker with next steps',
      'Checking contrast and screen reader labels',
    ],
    result: 'Status tracker ready at localhost:5173/claim-status',
  },
  {
    id: 'onboard',
    label: 'First week onboarding',
    prompt: 'Design a first week onboarding checklist that adapts to each new customer',
    steps: [
      'Clustering 6 onboarding personas from CRM notes',
      'Building an adaptive checklist component',
      'Wiring progress that persists across visits',
      'Writing a one page share out for stakeholders',
    ],
    result: 'Onboarding flow ready at localhost:5173/welcome',
  },
];

export const CX_AREAS = [
  'Agentic CX',
  'Service design',
  'Research ops',
  'Voice of customer',
  'Digital product',
  'Contact center',
  'Something else',
];

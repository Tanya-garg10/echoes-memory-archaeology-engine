import type {
  ActivityEvent,
  AnalysisResult,
  Investigation,
  VaultDocument,
} from '../types';

export const PROJECT_AURORA_ID = 'demo-project-aurora';

export const PROJECT_AURORA_DOCUMENTS: VaultDocument[] = [
  {
    id: 'aurora-doc-1',
    name: 'aurora_proposal_v1.txt',
    format: 'txt',
    sizeBytes: 1184,
    wordCount: 162,
    charCount: 1094,
    uploadedAt: '2026-01-14T09:15:00Z',
    status: 'ready',
    isDemo: true,
    content: `[FICTIONAL DEMO RECORD]
Project Aurora — Initial Proposal
Date: January 14, 2026
Author: Maya Chen (Staff Product Engineer)
Stakeholders listed: Maya Chen, David Okafor (Engineering Lead), Priya Nair (Head of Product)

Objective:
Build a real-time personalized recommendation engine ("Aurora") for the customer discovery feed to replace the existing manual curation rules.

Proposed Scope:
1. Train a collaborative filtering + session-intent ranking model on 18 months of historical clickstream and bookmark events.
2. Expose a sub-120ms inference endpoint serving the top 12 ranked items per user.
3. Launch an internal beta by March 6, 2026, followed by 100% rollout by April 10, 2026.

Success Criteria:
- +12% increase in weekly returning readers
- p95 latency under 120ms
- Fewer than 0.2% fallback responses

Assumptions noted in proposal:
"Historical interaction logs from Q1 2025 through Q4 2025 are assumed clean, complete, and legally cleared for model training."`,
  },
  {
    id: 'aurora-doc-2',
    name: 'sync_notes_reliability.txt',
    format: 'txt',
    sizeBytes: 1042,
    wordCount: 146,
    charCount: 988,
    uploadedAt: '2026-02-03T16:40:00Z',
    status: 'ready',
    isDemo: true,
    content: `[FICTIONAL DEMO RECORD]
Weekly Architecture Sync — Reliability Review
Date: February 3, 2026
Attendees: David Okafor, Maya Chen, Luis Ortega (SRE)

Summary of Discussion:
- Luis Ortega raised reliability concerns regarding the real-time recommendation pipeline. During load replay tests, the feature store timed out under 3x burst traffic, driving fallback rates to 11.4% (far above the 0.2% proposal target).
- David Okafor questioned whether Aurora should ship with an unverified cold-start fallback: "If the ranking service degrades during peak mornings, silent stale recommendations could erode reader trust more than keeping manual curation."
- Maya Chen proposed adding a circuit breaker plus a hybrid rules-based ranking fallback.
- Open Action Item: Luis to share updated latency benchmark after caching layer upgrade. No due date recorded.
- Note: Priya Nair was invited but did not attend. No written approval decision was recorded.`,
  },
  {
    id: 'aurora-doc-3',
    name: 'data_audit_memo.txt',
    format: 'txt',
    sizeBytes: 986,
    wordCount: 138,
    charCount: 924,
    uploadedAt: '2026-02-19T11:05:00Z',
    status: 'ready',
    isDemo: true,
    content: `[FICTIONAL DEMO RECORD]
Internal Memo — Training Dataset Audit
Date: February 19, 2026
From: Hannah Brooks (Data Governance Analyst)
To: Maya Chen, David Okafor

Findings:
Contrary to the assumption in aurora_proposal_v1.txt, historical clickstream events from April 2025 through August 2025 are incomplete. A schema migration dropped bookmark attribution fields across five consecutive months, leaving only 7 usable months of labeled behavioral data instead of the planned 18 months.

Additionally, approximately 28% of remaining session records lack regional consent flags and cannot be used for personalized ranking without re-verification.

Recommendation from Hannah Brooks:
Pause personalized model training until data backfill feasibility is evaluated. No backfill cost estimate or sign-off date is attached to this memo.`,
  },
  {
    id: 'aurora-doc-4',
    name: 'sprint_handoff_pivot.txt',
    format: 'txt',
    sizeBytes: 912,
    wordCount: 127,
    charCount: 848,
    uploadedAt: '2026-03-11T14:20:00Z',
    status: 'ready',
    isDemo: true,
    content: `[FICTIONAL DEMO RECORD]
Sprint Handoff Note — Direction Update
Date: Not recorded (uploaded March 11, 2026; event date unknown)
Author: Unknown (shared in #aurora-handoff export)

Update:
Aurora is no longer pursuing a real-time personalized recommendation engine for the Q2 release. Engineering capacity has shifted to a deterministic editorial digest paired with lightweight topic clustering that requires no user-level behavioral training data.

"We agreed last week to shelve the real-time collaborative ranker and ship topic-grouped digests first so the March beta window isn't completely missed."

Note missing from handoff:
This note does not identify who attended "last week's" agreement, does not attach meeting minutes, and contains no explicit record identifying who approved canceling the original recommendation-engine scope or changing the April 10 rollout commitment.`,
  },
];

export const PROJECT_AURORA_DEMO_ANALYSIS: AnalysisResult = {
  source: 'fictional_demo',
  projectTitle: 'Project Aurora (Fictional Demo)',
  usage: null,
  documentInsights: [
    {
      documentId: 'aurora-doc-1',
      documentName: 'aurora_proposal_v1.txt',
      summary:
        'Maya Chen proposes replacing manual curation with a real-time personalized recommendation engine trained on 18 months of clickstream and bookmark data, targeting internal beta by March 6 and full rollout by April 10.',
      mentionedDates: ['January 14, 2026', 'March 6, 2026', 'April 10, 2026', 'Q1 2025 through Q4 2025'],
      people: ['Maya Chen', 'David Okafor', 'Priya Nair'],
      entities: ['Project Aurora', 'Collaborative filtering model', 'Clickstream logs', 'Bookmark events'],
      decisions: ['Proposed targets: +12% returning readers, <120ms p95 latency, <0.2% fallback rate'],
      importantStatements: [
        {
          quote: 'Historical interaction logs from Q1 2025 through Q4 2025 are assumed clean, complete, and legally cleared for model training.',
          context: 'Core assumption later contradicted by the February 19 data audit memo.',
        },
      ],
    },
    {
      documentId: 'aurora-doc-2',
      documentName: 'sync_notes_reliability.txt',
      summary:
        'SRE load replay tests showed the feature store timing out under 3x burst traffic, raising fallback rates to 11.4%. The team discussed a circuit breaker and hybrid fallback while noting Priya Nair did not attend.',
      mentionedDates: ['February 3, 2026'],
      people: ['David Okafor', 'Maya Chen', 'Luis Ortega', 'Priya Nair'],
      entities: ['Feature store', 'Circuit breaker', 'Cold-start fallback', 'Manual curation'],
      decisions: ['Open action item assigned to Luis Ortega for post-caching latency benchmarks (no due date)'],
      importantStatements: [
        {
          quote: 'the feature store timed out under 3x burst traffic, driving fallback rates to 11.4%',
          context: 'Exceeds the proposal threshold of 0.2% by a wide margin.',
        },
      ],
    },
    {
      documentId: 'aurora-doc-3',
      documentName: 'data_audit_memo.txt',
      summary:
        'Hannah Brooks audited the training dataset and discovered five months of missing bookmark attribution data plus 28% of remaining sessions lacking regional consent flags, recommending a pause on personalized training.',
      mentionedDates: ['February 19, 2026', 'April 2025 through August 2025'],
      people: ['Hannah Brooks', 'Maya Chen', 'David Okafor'],
      entities: ['Bookmark attribution fields', 'Regional consent flags', 'Schema migration'],
      decisions: ['Recommendation only: pause personalized model training pending backfill review'],
      importantStatements: [
        {
          quote: 'leaving only 7 usable months of labeled behavioral data instead of the planned 18 months',
          context: 'Directly invalidates the 18-month training assumption in the proposal.',
        },
      ],
    },
    {
      documentId: 'aurora-doc-4',
      documentName: 'sprint_handoff_pivot.txt',
      summary:
        'An unattributed, undated handoff note states Aurora shifted from a real-time personalized engine to a deterministic editorial digest with topic clustering, referencing an undocumented meeting from "last week".',
      mentionedDates: ['Date: Not recorded', 'Q2 release', 'March beta window', 'April 10'],
      people: ['Unknown author'],
      entities: ['Editorial digest', 'Topic clustering', '#aurora-handoff'],
      decisions: ['Reported shift to shelve real-time collaborative ranker (approver not recorded)'],
      importantStatements: [
        {
          quote: 'We agreed last week to shelve the real-time collaborative ranker and ship topic-grouped digests first',
          context: 'Confirms a major direction pivot without citing attendees or approval authority.',
        },
      ],
    },
  ],
  timeline: [
    {
      id: 'evt-1',
      title: 'Original recommendation-engine proposal authored',
      date: '2026-01-14',
      dateDisplay: 'Jan 14, 2026',
      dateKnown: true,
      description:
        'Maya Chen proposes Project Aurora as a real-time collaborative filtering and session-intent ranking engine trained on 18 months of clickstream logs, targeting March 6 beta and April 10 rollout.',
      sourceDocument: 'aurora_proposal_v1.txt',
      evidence: 'Train a collaborative filtering + session-intent ranking model on 18 months of historical clickstream and bookmark events.',
      confidence: 'high',
      participants: ['Maya Chen', 'David Okafor', 'Priya Nair'],
      category: 'proposal',
    },
    {
      id: 'evt-2',
      title: 'Reliability concerns surfaced in architecture sync',
      date: '2026-02-03',
      dateDisplay: 'Feb 3, 2026',
      dateKnown: true,
      description:
        'Luis Ortega reports feature store timeouts under 3x burst traffic, driving fallback rates to 11.4% versus the 0.2% proposal target. David Okafor flags trust risks if stale recommendations appear during peak mornings.',
      sourceDocument: 'sync_notes_reliability.txt',
      evidence: 'the feature store timed out under 3x burst traffic, driving fallback rates to 11.4% (far above the 0.2% proposal target).',
      confidence: 'high',
      participants: ['Luis Ortega', 'David Okafor', 'Maya Chen'],
      category: 'concern',
    },
    {
      id: 'evt-3',
      title: 'Training dataset gaps and consent exclusions discovered',
      date: '2026-02-19',
      dateDisplay: 'Feb 19, 2026',
      dateKnown: true,
      description:
        'Hannah Brooks reports a schema migration dropped 5 months of bookmark attribution data (April–August 2025) and 28% of remaining session logs lack regional consent flags. Only 7 usable months remain.',
      sourceDocument: 'data_audit_memo.txt',
      evidence: 'leaving only 7 usable months of labeled behavioral data instead of the planned 18 months.',
      confidence: 'high',
      participants: ['Hannah Brooks', 'Maya Chen', 'David Okafor'],
      category: 'concern',
    },
    {
      id: 'evt-4',
      title: 'Unattributed pivot to editorial digest and topic clustering',
      date: null,
      dateDisplay: 'Unknown date (uploaded Mar 11, 2026)',
      dateKnown: false,
      description:
        'An unsigned handoff note announces Aurora abandoned the real-time personalized ranker in favor of a deterministic editorial digest with topic clustering. Neither the decision date nor approver is documented.',
      sourceDocument: 'sprint_handoff_pivot.txt',
      evidence: 'We agreed last week to shelve the real-time collaborative ranker and ship topic-grouped digests first',
      confidence: 'uncertain',
      uncertaintyNote: 'The note references "last week" without a recorded authorship date or meeting record.',
      participants: ['Unknown author'],
      category: 'pivot',
    },
  ],
  graphNodes: [
    {
      id: 'doc-1',
      label: 'aurora_proposal_v1.txt',
      kind: 'document',
      summary: 'Initial January 14 proposal outlining real-time personalized recommendation engine.',
      dateDisplay: 'Jan 14, 2026',
      sourceDocument: 'aurora_proposal_v1.txt',
    },
    {
      id: 'doc-2',
      label: 'sync_notes_reliability.txt',
      kind: 'document',
      summary: 'Architecture sync documenting 11.4% fallback rates during burst replay tests.',
      dateDisplay: 'Feb 3, 2026',
      sourceDocument: 'sync_notes_reliability.txt',
    },
    {
      id: 'doc-3',
      label: 'data_audit_memo.txt',
      kind: 'document',
      summary: 'Data governance audit flagging 5 missing months and consent exclusions.',
      dateDisplay: 'Feb 19, 2026',
      sourceDocument: 'data_audit_memo.txt',
    },
    {
      id: 'doc-4',
      label: 'sprint_handoff_pivot.txt',
      kind: 'document',
      summary: 'Undated, unattributed handoff note reporting shift to editorial digest.',
      dateDisplay: 'Unknown date',
      sourceDocument: 'sprint_handoff_pivot.txt',
    },
    {
      id: 'p-maya',
      label: 'Maya Chen',
      kind: 'person',
      summary: 'Staff Product Engineer who authored the original Aurora proposal and suggested a circuit breaker.',
      sourceDocument: 'aurora_proposal_v1.txt',
    },
    {
      id: 'p-david',
      label: 'David Okafor',
      kind: 'person',
      summary: 'Engineering Lead who questioned shipping with unverified cold-start fallbacks.',
      sourceDocument: 'sync_notes_reliability.txt',
    },
    {
      id: 'p-luis',
      label: 'Luis Ortega',
      kind: 'person',
      summary: 'SRE who raised feature store timeout and fallback concerns.',
      sourceDocument: 'sync_notes_reliability.txt',
    },
    {
      id: 'p-hannah',
      label: 'Hannah Brooks',
      kind: 'person',
      summary: 'Data Governance Analyst who uncovered the missing 5 months of data and consent gap.',
      sourceDocument: 'data_audit_memo.txt',
    },
    {
      id: 'p-priya',
      label: 'Priya Nair',
      kind: 'person',
      summary: 'Head of Product listed as stakeholder, absent from the reliability sync, no documented pivot sign-off.',
      sourceDocument: 'aurora_proposal_v1.txt',
    },
    {
      id: 'ev-reliability',
      label: '11.4% Fallback Breach',
      kind: 'event',
      summary: 'Feature store timeouts under 3x burst traffic drove fallback rate to 57x the proposal ceiling.',
      dateDisplay: 'Feb 3, 2026',
      sourceDocument: 'sync_notes_reliability.txt',
      evidence: 'driving fallback rates to 11.4% (far above the 0.2% proposal target).',
    },
    {
      id: 'ev-data-gap',
      label: '5-Month Data Loss',
      kind: 'event',
      summary: 'Schema migration dropped April–August 2025 bookmark attribution plus 28% lacked consent flags.',
      dateDisplay: 'Feb 19, 2026',
      sourceDocument: 'data_audit_memo.txt',
      evidence: 'leaving only 7 usable months of labeled behavioral data instead of the planned 18 months.',
    },
    {
      id: 'dec-pause',
      label: 'Pause Training Rec',
      kind: 'decision',
      summary: 'Data governance recommendation to pause personalized model training pending backfill evaluation.',
      dateDisplay: 'Feb 19, 2026',
      sourceDocument: 'data_audit_memo.txt',
    },
    {
      id: 'dec-pivot',
      label: 'Pivot to Editorial Digest',
      kind: 'decision',
      summary: 'Unattributed decision to replace real-time ranking with deterministic topic-grouped digests.',
      dateDisplay: 'Unknown date',
      sourceDocument: 'sprint_handoff_pivot.txt',
      evidence: 'shelve the real-time collaborative ranker and ship topic-grouped digests first',
    },
    {
      id: 'ms-beta',
      label: 'March 6 Beta Window',
      kind: 'milestone',
      summary: 'Original target date for internal beta; referenced indirectly in the later pivot handoff.',
      dateDisplay: 'Mar 6, 2026',
      sourceDocument: 'aurora_proposal_v1.txt',
    },
  ],
  graphEdges: [
    { id: 'e-1', source: 'p-maya', target: 'doc-1', relation: 'authored' },
    { id: 'e-2', source: 'doc-1', target: 'ms-beta', relation: 'targeted' },
    { id: 'e-3', source: 'doc-1', target: 'p-priya', relation: 'listed stakeholder' },
    { id: 'e-4', source: 'p-luis', target: 'ev-reliability', relation: 'reported' },
    { id: 'e-5', source: 'doc-2', target: 'ev-reliability', relation: 'documented' },
    { id: 'e-6', source: 'p-david', target: 'doc-2', relation: 'raised trust risk' },
    { id: 'e-7', source: 'p-hannah', target: 'ev-data-gap', relation: 'uncovered' },
    { id: 'e-8', source: 'doc-3', target: 'ev-data-gap', relation: 'reported' },
    { id: 'e-9', source: 'ev-data-gap', target: 'dec-pause', relation: 'prompted' },
    { id: 'e-10', source: 'ev-data-gap', target: 'doc-1', relation: 'contradicted assumption in' },
    { id: 'e-11', source: 'doc-4', target: 'dec-pivot', relation: 'announced' },
    { id: 'e-12', source: 'dec-pivot', target: 'ms-beta', relation: 'sought to preserve' },
    { id: 'e-13', source: 'dec-pause', target: 'dec-pivot', relation: 'likely contributed to' },
    { id: 'e-14', source: 'ev-reliability', target: 'dec-pivot', relation: 'preceded' },
  ],
  missingChapter: [
    {
      id: 'gap-1',
      kind: 'contradiction',
      title: 'Training data completeness assumption refuted',
      description:
        'The January proposal assumed 18 months of clean, legally cleared logs from Q1–Q4 2025. The February 19 audit directly contradicts this: five months are missing bookmark attribution and 28% of remaining records lack consent flags.',
      severity: 'high',
      classification: 'confirmed_fact',
      evidence: [
        {
          documentName: 'aurora_proposal_v1.txt',
          excerpt: 'Historical interaction logs from Q1 2025 through Q4 2025 are assumed clean, complete, and legally cleared for model training.',
        },
        {
          documentName: 'data_audit_memo.txt',
          excerpt: 'leaving only 7 usable months of labeled behavioral data instead of the planned 18 months.',
        },
      ],
      suggestedQuestion: 'Was a preliminary data check performed before authoring the January 14 proposal?',
    },
    {
      id: 'gap-2',
      kind: 'unresolved_decision',
      title: 'No recorded approver for the pivot to editorial digests',
      description:
        'The handoff note states "We agreed last week to shelve the real-time collaborative ranker," yet no document names the attendees or identifies who authorized canceling the original recommendation scope.',
      severity: 'high',
      classification: 'confirmed_fact',
      evidence: [
        {
          documentName: 'sprint_handoff_pivot.txt',
          excerpt: 'This note does not identify who attended "last week\'s" agreement, does not attach meeting minutes, and contains no explicit record identifying who approved canceling the original recommendation-engine scope',
        },
      ],
      suggestedQuestion: 'Did Priya Nair (Head of Product) or David Okafor formally approve shelving the personalized ranker?',
    },
    {
      id: 'gap-3',
      kind: 'timeline_gap',
      title: 'Unrecorded 20-day gap between audit memo and handoff upload',
      description:
        'Between February 19 (data audit recommendation) and March 11 (handoff upload), no meeting minutes, caching benchmark results from Luis Ortega, or backfill feasibility notes appear in the vault.',
      severity: 'medium',
      classification: 'confirmed_fact',
      evidence: [
        {
          documentName: 'sync_notes_reliability.txt',
          excerpt: 'Open Action Item: Luis to share updated latency benchmark after caching layer upgrade. No due date recorded.',
        },
        {
          documentName: 'sprint_handoff_pivot.txt',
          excerpt: 'Date: Not recorded (uploaded March 11, 2026; event date unknown)',
        },
      ],
      suggestedQuestion: 'Were Luis Ortega’s caching benchmarks ever completed, and did they influence the decision?',
    },
    {
      id: 'gap-4',
      kind: 'missing_explanation',
      title: 'Combined technical & governance pressures likely drove the pivot',
      description:
        'While the handoff note cites preserving the March beta window, it does not explicitly weigh whether the 11.4% fallback failure, the 7-month data shortfall, or consent restrictions was the decisive blocker.',
      severity: 'medium',
      classification: 'possible_interpretation',
      evidence: [
        {
          documentName: 'sync_notes_reliability.txt',
          excerpt: 'driving fallback rates to 11.4% (far above the 0.2% proposal target).',
        },
        {
          documentName: 'data_audit_memo.txt',
          excerpt: 'Pause personalized model training until data backfill feasibility is evaluated.',
        },
      ],
      suggestedQuestion: 'What single blocker actually triggered shelving real-time personalization?',
    },
  ],
  story: {
    headline: 'How a Real-Time Recommendation Engine Quietly Became an Editorial Digest',
    overview:
      'Over roughly eight weeks of documented fragments, Project Aurora moved from an ambitious personalized ranking engine toward a deterministic topic-grouped digest. Two concrete blockers—feature store instability and missing, unconsented training data—appear in the record before an unattributed handoff announces the pivot without naming an approver.',
    originalIdea:
      'On January 14, 2026, Staff Product Engineer Maya Chen proposed Project Aurora to replace manual feed curation with a real-time collaborative filtering and session-intent ranker. The plan assumed 18 months of complete, legally cleared interaction data and targeted a sub-120ms p95 latency, under 0.2% fallbacks, a March 6 internal beta, and full rollout on April 10.',
    keyDevelopments:
      'Within three weeks, engineering held a reliability review with David Okafor, Maya Chen, and SRE Luis Ortega. While Maya proposed adding a circuit breaker and hybrid fallback, Luis was assigned an open-ended action item to deliver updated caching-layer latency benchmarks. Stakeholder Priya Nair did not attend.',
    importantWarnings:
      'Two severe warnings broke the proposal’s core assumptions. First, burst load replay tests on February 3 produced 11.4% fallback rates due to feature store timeouts. Second, a February 19 audit by Hannah Brooks revealed that a schema migration dropped five months of bookmark attribution data (April–August 2025) and left 28% of remaining session records missing regional consent flags—leaving only 7 usable months.',
    changesInDirection:
      'An undated, unattributed handoff note uploaded on March 11 declares that Aurora is no longer building a real-time personalized engine for Q2. Instead, the team shifted to a deterministic editorial digest paired with lightweight topic clustering requiring no behavioral training data.',
    finalOutcome:
      'The last documented record captures the planned topic-grouped digest direction as an effort to salvage the March beta window. Neither the fate of the April 10 full rollout nor the backfill evaluation for the missing training data is resolved in the vault.',
    unansweredQuestions: [
      'Who attended the meeting referenced as "last week" and formally authorized canceling the recommendation engine?',
      'Did Luis Ortega complete the post-caching latency benchmark requested on February 3?',
      'Was the April 10 full rollout commitment canceled or reassigned to the editorial digest?',
      'Will the missing April–August 2025 bookmark attribution data ever be backfilled or permanently written off?',
    ],
    evidenceNotes: [
      {
        documentName: 'aurora_proposal_v1.txt',
        excerpt: 'Historical interaction logs from Q1 2025 through Q4 2025 are assumed clean, complete, and legally cleared.',
      },
      {
        documentName: 'sync_notes_reliability.txt',
        excerpt: 'the feature store timed out under 3x burst traffic, driving fallback rates to 11.4%.',
      },
      {
        documentName: 'data_audit_memo.txt',
        excerpt: 'leaving only 7 usable months of labeled behavioral data instead of the planned 18 months.',
      },
      {
        documentName: 'sprint_handoff_pivot.txt',
        excerpt: 'We agreed last week to shelve the real-time collaborative ranker and ship topic-grouped digests first.',
      },
    ],
  },
};

export function createDemoInvestigation(): Investigation {
  return {
    id: PROJECT_AURORA_ID,
    title: 'Project Aurora',
    description:
      "Reconstructing the history behind a project's changing decisions.",
    createdAt: '2026-01-14T09:15:00Z',
    updatedAt: '2026-03-11T14:20:00Z',
    isDemo: true,
    status: 'demo',
    documents: PROJECT_AURORA_DOCUMENTS,
    analysis: PROJECT_AURORA_DEMO_ANALYSIS,
  };
}

export const SAMPLE_ACTIVITY_EVENTS: ActivityEvent[] = [
  {
    id: 'sample-act-1',
    type: 'document_uploaded',
    title: 'Document uploaded',
    detail: 'sprint_handoff_pivot.txt added to Project Aurora (fictional demo)',
    timestamp: '2026-03-11T14:20:00Z',
    investigationId: PROJECT_AURORA_ID,
    isSample: true,
  },
  {
    id: 'sample-act-2',
    type: 'events_extracted',
    title: 'Events extracted',
    detail: '4 chronological events mapped (1 undated) in Project Aurora',
    timestamp: '2026-03-11T14:21:00Z',
    investigationId: PROJECT_AURORA_ID,
    isSample: true,
  },
  {
    id: 'sample-act-3',
    type: 'relationship_discovered',
    title: 'New relationship discovered',
    detail: 'Linked data_audit_memo.txt contradiction to aurora_proposal_v1.txt',
    timestamp: '2026-03-11T14:22:00Z',
    investigationId: PROJECT_AURORA_ID,
    isSample: true,
  },
  {
    id: 'sample-act-4',
    type: 'investigation_updated',
    title: 'Investigation updated',
    detail: 'Missing Chapter flagged 4 unresolved gaps & contradictions',
    timestamp: '2026-03-11T14:23:00Z',
    investigationId: PROJECT_AURORA_ID,
    isSample: true,
  },
];

/**
 * Test categories configuration
 * - id: Must match the keys used in data/labs/
 * - name: Display name
 * - description: Brief description shown in the row header
 * - isEval: false leaves the category out of every evaluation/engagement count
 *   on the Data tab (it still shows on the dashboard and in the Domains view)
 */
export const testCategories = [
  {
    id: "biorisk",
    name: "Chem/Bio",
    description: "Chemical and biological capabilities and uplift"
  },
  {
    id: "nuclear",
    name: "Radiological/Nuclear",
    description: "Radiological and nuclear capabilities and uplift"
  },
  {
    id: "cybersec",
    name: "Cybersecurity",
    description: "Cyber/hacking capabilities and uplift"
  },
  {
    id: "safeguards",
    name: "Safeguards and Robustness",
    description: "Jailbreaks, prompt injection, and tests of classifiers and other safeguards, in any domain"
  },
  {
    id: "autonomous",
    name: "AI R&D and Autonomy",
    description: "AI R&D automation, agentic capabilities, resource acquisition, self-replication"
  },
  {
    id: "alignment",
    name: "Alignment and Control",
    description: "Scheming, deception, sabotage, loss of control, eval awareness, monitorability"
  },
  {
    id: "review",
    name: "External Review",
    description: "Advice on or review of risk classification, methodology, and mitigations. Not counted as an evaluation",
    isEval: false
  },
  {
    id: "other",
    name: "Other",
    description: "General red teaming, manipulation, model welfare, and unspecified evals"
  },
];

/**
 * How directly the source supports an entry. Entries set `basis` to one of these ids;
 * an entry with no `basis` shows as "Not yet reviewed".
 */
export const basisLabels = {
  stated: { name: "Stated in source", description: "The source directly supports this entry." },
  judgment: { name: "Judgment call", description: "The source could reasonably be classified differently." },
  inferred: { name: "Inferred", description: "The source does not explicitly state a key fact, so I inferred it." },
  unreviewed: { name: "Under review", description: "Currently assessing the basis for this entry." },
};

/**
 * Evaluator configuration
 * - color: Accent color on the dashboard (evaluator buttons and pill borders)
 * - type: "private" | "public" | "other"
 *
 * Add new evaluators here AND to evaluatorOrder below as they appear in the ecosystem.
 * Names must match the "evaluator" field used in labsData exactly.
 */
export const evaluators = {
  "10a Labs": { color: "#142cff", type: "private" },
  "ALICE": { color: "#2596be", type: "private" },
  "Andon Labs": { color: "#f6efa2", type: "private" },
  "Apollo Research": { color: "#2d7a6d", type: "private" },
  "Cathedral": { color: "#7a3b5e", type: "private" },
  "Deloitte": { color: "#5a8520", type: "private" },
  "Dyno Therapeutics": { color: "#7691d2", type: "private" },
  "Eleos": { color: "#4a5cb8", type: "private" },
  "Epoch AI": { color: "#70efd1", type: "private" },
  "Exponential Security Labs": { color: "#000000", type: "private" },
  "Faculty": { color: "#5a6b4d", type: "private" },
  "FAR.AI": { color: "#4a5560", type: "private" },
  "Frontier Design": { color: "#21c4c4", type: "private" },
  "Gray Swan": { color: "#4a6a8a", type: "private" },
  "Haize Labs": { color: "#555555", type: "private" },
  "Handshake": { color: "#d3fb52", type: "private" },
  "Irregular (fka Pattern)": { color: "#3a3a3a", type: "private" },
  "Lysios": { color: "#440d16", type: "private" },
  "Meridian Labs": { color: "#0284c7", type: "private" },
  "METR": { color: "#4a7a45", type: "private" },
  "Microsoft": { color: "#b83a10", type: "private" },
  "pattrn.ai": { color: "#3978f2", type: "private" },
  "Redwood Research": { color: "#1a7d5c", type: "private" },
  "Scale": { color: "#b4a3ff", type: "private" },
  "SecureBio": { color: "#0078a0", type: "private" },
  "Sequitur Research": { color: "#8b7ff0", type: "private" },
  "Signature Science": { color: "#005520", type: "private" },
  "Trajectory Labs": { color: "#ee6018", type: "private" },
  "Vals AI": { color: "#284d32", type: "private" },
  "Virtue AI": { color: "#3b3b3b", type: "private" },

  "NNSA": { color: "#a86010", type: "public" },
  "UK AISI": { color: "#901028", type: "public" },
  "US CAISSI (fka CAISI/AISI)": { color: "#006820", type: "public" },

  "Domain experts": { color: "#6a2590", type: "other" },
  "Individual red teamers": { color: "#D2042D", type: "other" },
  "Uplift trial participants": { color: "#287818", type: "other" },
  "Unidentified third party": { color: "#505050", type: "other" },
};

/**
 * Evaluator display order within each category
 * Evaluators will appear in this order in the Key Evaluators section
 */
export const evaluatorOrder = {
  private: ["10a Labs", "ALICE", "Andon Labs", "Apollo Research", "Cathedral", "Deloitte", "Dyno Therapeutics", "Eleos", "Epoch AI", "Exponential Security Labs", "Faculty", "FAR.AI", "Frontier Design", "Gray Swan", "Haize Labs", "Handshake", "Irregular (fka Pattern)", "Lysios", "Meridian Labs", "METR", "Microsoft", "pattrn.ai", "Redwood Research", "Scale", "SecureBio", "Sequitur Research", "Signature Science", "Trajectory Labs", "Vals AI", "Virtue AI"],
  public: ["NNSA", "UK AISI", "US CAISSI (fka CAISI/AISI)"],
  other: ["Domain experts", "Individual red teamers", "Uplift trial participants", "Unidentified third party"],
};

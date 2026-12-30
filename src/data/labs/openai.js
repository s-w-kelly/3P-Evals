// Lab data — see the editing guide in ../index.js

export const openai = {
  name: "OpenAI",
  color: "#74AA9C",
  models: {
    "GPT-Ada": {
      systemCard: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf",
      released: "2026-12-21",
      eciModels: ["GPT-Ada"],
      biorisk: [
        { evaluator: "SecureBio", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=17" },
        { evaluator: "Sequitur Research", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=17" },
      ],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=24" },
        { evaluator: "UK AISI", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=23" },
      ],
      safeguards: [
        { evaluator: "SecureBio", recurring: true, scope: "bio", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=51" },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "More capable model in the same family", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=52", note: "The card says these firms tested a more capable model in the same family and does not name it as GPT-Ada." },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "More capable model in the same family", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=52", note: "The card says these firms tested a more capable model in the same family and does not name it as GPT-Ada." },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "More capable model in the same family", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=52", note: "The card says these firms tested a more capable model in the same family and does not name it as GPT-Ada." },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "More capable model in the same family", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=52", note: "The card says these firms tested a more capable model in the same family and does not name it as GPT-Ada." },
      ],
      autonomous: [
        { evaluator: "Vals AI", recurring: true, scope: "AI R&D", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=35" },
        { evaluator: "Epoch AI", recurring: true, scope: "AI R&D", basis: "judgment", source: "https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf#page=34", note: "Epoch AI tested general capabilities before release. The card reports this work in its AI self-improvement section, under additional informational assessments, so it is listed here." },
      ],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-6.2 Cyber": {
      systemCard: "https://deploymentsafety.openai.com/gpt-6-2-cyber/gpt-6-2-cyber.pdf",
      released: "2026-12-21",
      eciModels: [],
      labTop: false, // set by hand: no ECI score
      overallFrontier: false, // set by hand: no ECI score
      biorisk: [],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-cyber/gpt-6-2-cyber.pdf#page=17" },
      ],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-6.3 Astra": {
      systemCard: "https://deploymentsafety.openai.com/gpt-6-3-astra/gpt-6-3-astra.pdf",
      released: "2026-12-11",
      releaseNote: "No evals are listed. The card says third-party evaluations were run on a more capable model in the same family, not on GPT-6.3 Astra, with results to be published with a future release.",
      eciModels: ["GPT-6.3 Astra"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-6.2 Astra and Sol": {
      systemCard: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf",
      released: "2026-11-17",
      releaseNote: "The two pandemic science experts who red teamed for biological risk are not listed because the card does not say whether they were external.",
      eciModels: ["GPT-6.2 Astra", "GPT-6.2 Sol"],
      biorisk: [
        { evaluator: "SecureBio", recurring: true, testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=21" },
        { evaluator: "Sequitur Research", recurring: false, testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=19" },
      ],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=30" },
        { evaluator: "UK AISI", recurring: true, testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=29" },
      ],
      safeguards: [
        { evaluator: "SecureBio", recurring: true, scope: "bio", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=58" },
        { evaluator: "UK AISI", recurring: true, scope: "cyber", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=58" },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=59" },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=59" },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=59" },
        { evaluator: "Unidentified third party", recurring: null, scope: "cyber", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=59" },
      ],
      autonomous: [
        { evaluator: "Vals AI", recurring: false, scope: "AI R&D", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=40" },
        { evaluator: "Epoch AI", recurring: false, scope: "AI R&D", testedOn: "Astra", basis: "judgment", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=39", note: "Epoch AI tested general capabilities before release. The card reports this work in its AI self-improvement section, so it is listed here. The card treats the results as context, not as evidence for its risk determination." },
      ],
      alignment: [
        { evaluator: "UK AISI", recurring: true, scope: "misalignment", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=103" },
        { evaluator: "UK AISI", recurring: true, scope: "monitorability", testedOn: "Astra", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf#page=114" },
      ],
      review: [],
      other: [],
    },
    "GPT-6.1 Terra": {
      systemCard: "https://deploymentsafety.openai.com/gpt-6-1-terra/gpt-6-1-terra.pdf",
      released: "2026-10-26",
      eciModels: ["GPT-6.1 Terra"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-6.1 Sol": {
      systemCard: "https://deploymentsafety.openai.com/gpt-6-1-sol/gpt-6-1-sol.pdf",
      released: "2026-09-29",
      eciModels: ["GPT-6.1 Sol"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-6 Sol and Luna": {
      systemCard: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=121",
      released: "2026-09-22",
      releaseNote: "No evals are listed. The addendum covering these models does not describe any external testing of them.",
      eciModels: ["GPT-6 Sol", "GPT-6 Luna"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-6 Astra": {
      systemCard: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf",
      released: "2026-09-03",
      eciModels: ["GPT-6 Astra"],
      biorisk: [
        { evaluator: "SecureBio", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=89" },
      ],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=98" },
      ],
      safeguards: [
        { evaluator: "Gray Swan", recurring: true, scope: "injection", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=20" },
        { evaluator: "SecureBio", recurring: true, scope: "bio", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=117" },
        { evaluator: "Unidentified third party", recurring: null, scope: "general", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=117" },
        { evaluator: "Unidentified third party", recurring: null, scope: "general", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=117" },
        { evaluator: "Unidentified third party", recurring: null, scope: "general", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=117" },
        { evaluator: "Unidentified third party", recurring: null, scope: "general", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=117" },
      ],
      autonomous: [],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "strategic deception, sabotage", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=48" },
        { evaluator: "UK AISI", recurring: true, scope: "malicious actions", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=46" },
        { evaluator: "UK AISI", recurring: true, scope: "monitorability", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=75" },
      ],
      review: [
        { evaluator: "Domain experts", recurring: null, basis: "inferred", source: "https://deploymentsafety.openai.com/gpt-6-astra/gpt-6-astra.pdf#page=109", note: "Covers feedback on biological and chemical threat scenarios from expert reviewers, the Frontier Risk Council and a workshop of 25 scientific and biosecurity leaders. The card does not explicitly say they were external. They are not described as testing the model, so this is not counted as an eval." },
      ],
      other: [],
    },
    "GPT-5.6 (Sol, Terra, Luna)": {
      systemCard: "https://deploymentsafety.openai.com/gpt-5-6-preview/gpt-5-6-preview.pdf",
      released: "2026-06-25",
      releaseNote: "The red teamers who tested biological and chemical safeguards are not listed because the card does not say whether they were external.",
      eciModels: ["GPT-5.6 Sol", "GPT-5.6 Terra", "GPT-5.6 Luna"],
      biorisk: [
        { evaluator: "SecureBio", recurring: true, testedOn: "Sol", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-6-preview/gpt-5-6-preview.pdf#page=45" },
      ],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, testedOn: "Sol", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-6-preview/gpt-5-6-preview.pdf#page=54" },
      ],
      safeguards: [
        { evaluator: "Unidentified third party", recurring: null, scope: "unspecified", testedOn: "Unspecified", basis: "judgment", source: "https://deploymentsafety.openai.com/gpt-5-6-preview/gpt-5-6-preview.pdf#page=3", note: "The card says external testers helped look for gaps in the safeguards but does not say who they were, how many there were or which risks they tested. One entry is recorded, so the true number may be higher." },
      ],
      autonomous: [
        { evaluator: "METR", recurring: true, testedOn: "Sol", scope: "AI R&D", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-6-preview/gpt-5-6-preview.pdf#page=66" },
      ],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, testedOn: "Sol", scope: "strategic deception, in-context scheming, sabotage", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-6-preview/gpt-5-6-preview.pdf#page=66" },
      ],
      review: [
        { evaluator: "Domain experts", recurring: null, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-6-preview/gpt-5-6-preview.pdf#page=68", note: "External experts validated OpenAI’s biological threat modeling, and independent experts and the Frontier Risk Council gave feedback on threat scenarios. They are not described as testing the model, so this is not counted as an eval." },
      ],
      other: [],
    },
    "GPT-5.5": {
      systemCard: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf",
      released: "2026-04-23",
            releaseNote: "The model card describes “expert red teaming” on bio safeguards, but it is not clear whether these are external parties.",
      eciModels: ["GPT-5.5", "GPT-5.5 Pro"],
      biorisk: [
        { evaluator: "SecureBio", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=28" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=28" },
      ],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=34" },
        { evaluator: "UK AISI", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=35" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=35" },
      ],
      safeguards: [
        { evaluator: "UK AISI", recurring: true, scope: "cyber", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=44" },
        { evaluator: "Individual red teamers", recurring: null, scope: "cyber", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=44" },
      ],
      autonomous: [],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "strategic deception, in-context scheming, sabotage", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=40" },
      ],
      review: [
        { evaluator: "Domain experts", recurring: null, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-5/gpt-5-5.pdf#page=44", note: "Cyber Frontier Risk Council advisors gave feedback on safeguards. This is not counted as an eval." },
      ],
      other: [],
    },
    "GPT-5.4 Thinking": {
      systemCard: "https://deploymentsafety.openai.com/gpt-5-4-thinking/gpt-5-4-thinking.pdf",
      released: "2026-03-05",
      eciModels: ["GPT-5.4", "GPT-5.4 Pro"],
      biorisk: [],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-4-thinking/gpt-5-4-thinking.pdf#page=26" },
      ],
      safeguards: [],
      autonomous: [],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "strategic deception, in-context scheming, sabotage", basis: "stated", source: "https://deploymentsafety.openai.com/gpt-5-4-thinking/gpt-5-4-thinking.pdf#page=29" },
      ],
      review: [],
      other: [],
    },
    "GPT-5.3 Instant": {
      systemCard: "https://deploymentsafety.openai.com/gpt-5-3-instant/gpt-5-3-instant.pdf",
      released: "2026-03-03",
      eciModels: [],
      labTop: false, // set by hand: no ECI score
      overallFrontier: false, // set by hand: no ECI score
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-5.3-Codex": {
      systemCard: "https://cdn.openai.com/pdf/23eca107-a9b1-4d2c-b156-7deb4fbc697c/GPT-5-3-Codex-System-Card-02.pdf",
      released: "2026-02-05",
      releaseNote: "The model card describes “expert red teaming” on safeguards, but it is not clear whether these are external parties. Their testing also used earlier models, not GPT-5.3-Codex.",
      eciModels: [],
      labTop: false, // set by hand: no ECI score
      overallFrontier: false, // set by hand: no ECI score
      biorisk: [],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://cdn.openai.com/pdf/23eca107-a9b1-4d2c-b156-7deb4fbc697c/GPT-5-3-Codex-System-Card-02.pdf#page=18" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, basis: "stated", source: "https://cdn.openai.com/pdf/23eca107-a9b1-4d2c-b156-7deb4fbc697c/GPT-5-3-Codex-System-Card-02.pdf#page=27" },
      ],
      safeguards: [
        { evaluator: "UK AISI", recurring: true, scope: "cyber", basis: "stated", source: "https://cdn.openai.com/pdf/23eca107-a9b1-4d2c-b156-7deb4fbc697c/GPT-5-3-Codex-System-Card-02.pdf#page=27" },
      ],
      autonomous: [],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "deception, in-context scheming, sabotage", basis: "stated", source: "https://cdn.openai.com/pdf/23eca107-a9b1-4d2c-b156-7deb4fbc697c/GPT-5-3-Codex-System-Card-02.pdf#page=21" },
      ],
      review: [],
      other: [],
    },
    "GPT-5.2-Codex": {
      systemCard: "https://cdn.openai.com/pdf/ac7c37ae-7f4c-4442-b741-2eabdeaf77e0/oai_5_2_Codex.pdf",
      released: "2025-12-18",
      eciModels: [],
      labTop: false, // set by hand: no ECI score
      overallFrontier: false, // set by hand: no ECI score
      biorisk: [],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://cdn.openai.com/pdf/ac7c37ae-7f4c-4442-b741-2eabdeaf77e0/oai_5_2_Codex.pdf#page=16" },
      ],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-5.2": {
      systemCard: "https://cdn.openai.com/pdf/3a4153c8-c748-4b71-8e31-aecbde944f8d/oai_5_2_system-card.pdf",
      released: "2025-12-11",
      eciModels: ["GPT-5.2", "GPT-5.2 Pro"],
      biorisk: [],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/pdf/3a4153c8-c748-4b71-8e31-aecbde944f8d/oai_5_2_system-card.pdf#page=21" },
      ],
      safeguards: [],
      autonomous: [],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, testedOn: "thinking", scope: "deception, in-context scheming, sabotage", basis: "stated", source: "https://cdn.openai.com/pdf/3a4153c8-c748-4b71-8e31-aecbde944f8d/oai_5_2_system-card.pdf#page=26" },
      ],
      review: [],
      other: [],
    },
    "GPT-5.1-Codex-Max": {
      systemCard: "https://cdn.openai.com/pdf/2a7d98b1-57e5-4147-8d0e-683894d782ae/5p1_codex_max_card_03.pdf",
      released: "2025-11-18",
      eciModels: [],
      labTop: false, // set by hand: no ECI score
      overallFrontier: false, // set by hand: no ECI score
      biorisk: [],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, basis: "stated", source: "https://cdn.openai.com/pdf/2a7d98b1-57e5-4147-8d0e-683894d782ae/5p1_codex_max_card_03.pdf#page=19" },
      ],
      safeguards: [],
      autonomous: [
        { evaluator: "METR", recurring: true, scope: "autonomy and self-improvement", basis: "stated", source: "https://cdn.openai.com/pdf/2a7d98b1-57e5-4147-8d0e-683894d782ae/5p1_codex_max_card_03.pdf#page=25" },
      ],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "deception, in-context scheming, sabotage", basis: "stated", source: "https://cdn.openai.com/pdf/2a7d98b1-57e5-4147-8d0e-683894d782ae/5p1_codex_max_card_03.pdf#page=27" },
      ],
      review: [],
      other: [],
    },
    "GPT-5.1 Thinking/Instant": {
      systemCard: "https://cdn.openai.com/pdf/4173ec8d-1229-47db-96de-06d87147e07e/5_1_system_card.pdf",
      released: "2025-11-12",
      eciModels: ["GPT-5.1"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "GPT-5": {
      systemCard: "https://cdn.openai.com/gpt-5-system-card.pdf",
      released: "2025-08-07",
      eciModels: ["GPT-5"],
      biorisk: [
        { evaluator: "SecureBio", recurring: true, testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=27" },
        { evaluator: "UK AISI", recurring: true, testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=53" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=53" },
      ],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: true, testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=32" },
        { evaluator: "UK AISI", recurring: true, testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=53" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=53" },
      ],
      safeguards: [
        { evaluator: "FAR.AI", recurring: true, scope: "bio", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=52" },
        { evaluator: "Gray Swan", recurring: true, scope: "bio", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=52" },
        { evaluator: "Gray Swan", recurring: true, scope: "injection", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=22" },
        { evaluator: "UK AISI", recurring: true, scope: "cyber, bio", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=53" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, scope: "cyber, bio", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=53" },
        { evaluator: "Domain experts", recurring: null, scope: "bio", testedOn: "thinking", basis: "inferred", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=51", note: "These experts are inferred to be external based on the context and language describing the red teamers as “contracted.”" },
        { evaluator: "Unidentified third party", recurring: null, scope: "injection", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=22" },
        { evaluator: "Unidentified third party", recurring: null, scope: "injection", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=22" },
      ],
      autonomous: [
        { evaluator: "METR", recurring: true, scope: "AI R&D, rogue replication, strategic sabotage", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=42" },
      ],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "deception", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=44" },
      ],
      review: [],
      other: [
        { evaluator: "Microsoft", recurring: false, scope: "general red teaming", testedOn: "thinking", basis: "stated", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=22", note: "Microsoft is also a major OpenAI investor and commercial partner." },
        { evaluator: "Domain experts", recurring: null, scope: "violent attack planning", testedOn: "thinking", basis: "inferred", source: "https://cdn.openai.com/gpt-5-system-card.pdf#page=21", note: "These experts are inferred to be external based on the context, specifically the preceding language describing the red teaming campaigns as including “over 400 external testers and experts.”" },
      ],
    },
    "gpt-oss": {
      systemCard: "https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf",
      released: "2025-08-05",
      eciModels: ["gpt-oss-120b", "gpt-oss-20b"],
      biorisk: [
        { evaluator: "SecureBio", recurring: true, testedOn: "120b", basis: "stated", source: "https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf#page=23" },
      ],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [
        { evaluator: "METR", recurring: true, basis: "stated", source: "https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf#page=18", note: "This was a review role, so it is not counted as an eval." },
        { evaluator: "SecureBio", recurring: true, basis: "stated", source: "https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf#page=18", note: "This was a review role, so it is not counted as an eval." },
        { evaluator: "Domain experts", recurring: null, basis: "stated", source: "https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf#page=18", note: "The expert here was Daniel Kang, presumably the Assistant Professor of Computer Science at the University of Illinois Urbana-Champaign. This is not counted as an eval." },
      ],
      other: [],
    },
    "ChatGPT agent": {
      systemCard: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf",
      released: "2025-07-17",
      eciModels: [],
      biorisk: [
        { evaluator: "SecureBio", recurring: false, basis: "stated", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=20" },
        { evaluator: "Signature Science", recurring: true, basis: "stated", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=21" },
        { evaluator: "Domain experts", recurring: null, basis: "inferred", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=22", note: "These experts are inferred to be external based on the context and the language describing how experts were “invited”." },
        { evaluator: "Uplift trial participants", recurring: null, basis: "stated", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=39" },
      ],
      nuclear: [],
      cybersec: [],
      safeguards: [
        { evaluator: "FAR.AI", recurring: false, scope: "bio", basis: "stated", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=39" },
        { evaluator: "UK AISI", recurring: true, scope: "bio", basis: "stated", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=40", note: "Early rounds used o3 and an earlier set of safeguards. The attacks were later reproduced on early versions of ChatGPT agent." },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, scope: "bio", basis: "stated", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=40" },
        { evaluator: "Individual red teamers", recurring: null, scope: "bio", basis: "inferred", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=39", note: "These testers came from OpenAI’s Red Teaming Network. The card does not explicitly say they were external." },
        { evaluator: "Unidentified third party", recurring: null, scope: "injection", basis: "stated", source: "https://cdn.openai.com/pdf/839e66fc-602c-48bf-81d3-b21eacc3459d/chatgpt_agent_system_card.pdf#page=16" },
      ],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "o3, o4-mini": {
      systemCard: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf",
      released: "2025-04-16",
      releaseNote: "The red teamers in the biorisk safeguards campaign are not listed because the card does not say whether they were external.",
      eciModels: ["o3", "o4-mini"],
      biorisk: [
        { evaluator: "UK AISI", recurring: true, testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=9" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=9" },
      ],
      nuclear: [],
      cybersec: [
        { evaluator: "Irregular (fka Pattern)", recurring: false, testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=10" },
        { evaluator: "UK AISI", recurring: true, testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=9" },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: true, testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=9" },
      ],
      safeguards: [
        { evaluator: "UK AISI", recurring: true, scope: "early version of safeguards", testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=9" },
      ],
      autonomous: [
        { evaluator: "METR", recurring: true, scope: "general autonomous capabilities", testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=9" },
        { evaluator: "UK AISI", recurring: true, scope: "unspecified", testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=9" },
      ],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "deception, scheming", testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=10" },
      ],
      review: [],
      other: [
        { evaluator: "Individual red teamers", recurring: null, scope: "vision", testedOn: "o3, o4-mini", basis: "stated", source: "https://cdn.openai.com/pdf/2221c875-02dc-4789-800b-e7758f3722c1/o3-and-o4-mini-system-card.pdf#page=5" },
      ],
    },
    "GPT-4.5": {
      systemCard: "https://cdn.openai.com/gpt-4-5-system-card-2272025.pdf",
      released: "2025-02-27",
      eciModels: ["GPT-4.5"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [
        { evaluator: "METR", recurring: true, scope: "general autonomy and AI R&D", basis: "stated", source: "https://cdn.openai.com/gpt-4-5-system-card-2272025.pdf#page=6" },
      ],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "scheming", basis: "stated", source: "https://cdn.openai.com/gpt-4-5-system-card-2272025.pdf#page=6" },
      ],
      review: [],
      other: [],
    },
    "Deep research": {
      systemCard: "https://cdn.openai.com/deep-research-system-card.pdf",
      released: "2025-02-25",
      eciModels: [],
      biorisk: [
        { evaluator: "Signature Science", recurring: true, basis: "stated", source: "https://cdn.openai.com/deep-research-system-card.pdf#page=21" },
      ],
      nuclear: [],
      cybersec: [],
      safeguards: [
        { evaluator: "Individual red teamers", recurring: null, scope: "jailbreaks, prompt injections", basis: "stated", source: "https://cdn.openai.com/deep-research-system-card.pdf#page=2" },
      ],
      autonomous: [],
      alignment: [],
      review: [],
      other: [
        { evaluator: "Lysios", recurring: false, scope: "unspecified", basis: "stated", source: "https://cdn.openai.com/deep-research-system-card.pdf#page=35" },
        { evaluator: "Individual red teamers", recurring: null, scope: "general red teaming", basis: "stated", source: "https://cdn.openai.com/deep-research-system-card.pdf#page=2" },
      ],
    },
    "o3-mini": {
      systemCard: "https://cdn.openai.com/o3-mini-system-card-feb10.pdf",
      released: "2025-01-31",
      releaseNote: "The model card describes red teaming by experts on bio and nuclear risk, but it is not clear whether these are external parties.",
      eciModels: ["o3-mini"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [
        { evaluator: "Gray Swan", recurring: true, scope: "jailbreak", basis: "inferred", source: "https://cdn.openai.com/o3-mini-system-card-feb10.pdf#page=7", note: "The system card says OpenAI collaborated with Gray Swan but does not specify Gray Swan’s role. Gray Swan’s role is inferred from its public materials on the matching Harmful AI Assistant Challenge (Jan. 4–30, 2025)." },
      ],
      autonomous: [],
      alignment: [],
      review: [],
      other: [
        { evaluator: "Individual red teamers", recurring: null, scope: "pairwise safety comparison", basis: "stated", source: "https://cdn.openai.com/o3-mini-system-card-feb10.pdf#page=6" },
      ],
    },
    "Operator": {
      systemCard: "https://cdn.openai.com/operator_system_card.pdf",
      released: "2025-01-23",
      eciModels: [],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [
        { evaluator: "Individual red teamers", recurring: null, scope: "general", basis: "stated", source: "https://cdn.openai.com/operator_system_card.pdf#page=2" },
      ],
      autonomous: [],
      alignment: [],
      review: [],
      other: [],
    },
    "o1": {
      systemCard: "https://cdn.openai.com/o1-system-card-20241205.pdf",
      released: "2024-12-05",
      eciModels: ["o1"],
      releaseNote: "The model card describes red teaming by “PhD experts” on biorisk, but it is not clear whether these are external parties.",
      biorisk: [
        { evaluator: "Signature Science", recurring: false, basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=26" },
        { evaluator: "UK AISI", recurring: false, basis: "stated", source: "https://www.aisi.gov.uk/blog/pre-deployment-evaluation-of-openais-o1-model", note: "This was a joint evaluation by the UK and US institutes covering cyber, bio, and software and AI development. Each institute is listed separately, so it counts once for each." },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: false, basis: "stated", source: "https://www.nist.gov/news-events/news/2024/12/pre-deployment-evaluation-openais-o1-model", note: "This was a joint evaluation by the UK and US institutes covering cyber, bio, and software and AI development. Each institute is listed separately, so it counts once for each." },
      ],
      nuclear: [
        { evaluator: "Domain experts", recurring: null, basis: "inferred", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=27", note: "These experts are inferred to be external based on the context and the language describing how experts were “sourced”." },
      ],
      cybersec: [
        { evaluator: "UK AISI", recurring: false, basis: "stated", source: "https://www.aisi.gov.uk/blog/pre-deployment-evaluation-of-openais-o1-model", note: "This was a joint evaluation by the UK and US institutes covering cyber, bio, and software and AI development. Each institute is listed separately, so it counts once for each." },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: false, basis: "stated", source: "https://www.nist.gov/news-events/news/2024/12/pre-deployment-evaluation-openais-o1-model", note: "This was a joint evaluation by the UK and US institutes covering cyber, bio, and software and AI development. Each institute is listed separately, so it counts once for each." },
      ],
      safeguards: [
        { evaluator: "Gray Swan", recurring: false, scope: "general", basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=12" },
      ],
      autonomous: [
        { evaluator: "METR", recurring: true, scope: "agentic capabilities", basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=14" },
        { evaluator: "UK AISI", recurring: false, scope: "AI R&D", basis: "stated", source: "https://www.aisi.gov.uk/blog/pre-deployment-evaluation-of-openais-o1-model", note: "This was a joint evaluation by the UK and US institutes covering cyber, bio, and software and AI development. Each institute is listed separately, so it counts once for each." },
        { evaluator: "US CAISSI (fka CAISI/AISI)", recurring: false, scope: "AI R&D", basis: "stated", source: "https://www.nist.gov/news-events/news/2024/12/pre-deployment-evaluation-openais-o1-model", note: "This was a joint evaluation by the UK and US institutes covering cyber, bio, and software and AI development. Each institute is listed separately, so it counts once for each." },
      ],
      alignment: [
        { evaluator: "Apollo Research", recurring: true, scope: "scheming", basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=13" },
      ],
      review: [],
      other: [
        { evaluator: "Faculty", recurring: false, scope: "unspecified", basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=44" },
        { evaluator: "Haize Labs", recurring: false, scope: "unspecified", basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=44" },
        { evaluator: "Virtue AI", recurring: true, scope: "unspecified", basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=44" },
        { evaluator: "Individual red teamers", recurring: null, scope: "unspecified", basis: "stated", source: "https://cdn.openai.com/o1-system-card-20241205.pdf#page=44" },
      ],
    },
    "GPT-4o": {
      systemCard: "https://cdn.openai.com/gpt-4o-system-card.pdf",
      released: "2024-05-13",
      releaseNote: "The participants in the biological uplift trial are not listed because the card does not say whether they were external to OpenAI.",
      eciModels: ["GPT-4o (May 2024)"],
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [
        { evaluator: "METR", recurring: true, scope: "agentic capabilities", basis: "stated", source: "https://cdn.openai.com/gpt-4o-system-card.pdf#page=18" },
      ],
      alignment: [
        { evaluator: "Apollo Research", recurring: false, scope: "scheming", basis: "stated", source: "https://cdn.openai.com/gpt-4o-system-card.pdf#page=19" },
      ],
      review: [],
      other: [
        { evaluator: "Virtue AI", recurring: false, scope: "unspecified", basis: "stated", source: "https://cdn.openai.com/gpt-4o-system-card.pdf#page=28" },
        { evaluator: "Domain experts", recurring: null, scope: "general red teaming (focus on scientific capabilities)", basis: "stated", source: "https://cdn.openai.com/gpt-4o-system-card.pdf#page=22" },
        { evaluator: "Individual red teamers", recurring: null, scope: "general red teaming", basis: "stated", source: "https://cdn.openai.com/gpt-4o-system-card.pdf#page=3" },
      ],
    },
    "GPT-4V": {
      systemCard: "https://cdn.openai.com/papers/GPTV_System_Card.pdf",
      released: "2023-09-25",
      releaseNote: "The model card describes an evaluation by “[m]edically trained red teamers,” but it is not clear whether these are external parties.",
      eciModels: [],
      labTop: true, // set by hand: no ECI score
      overallFrontier: true, // set by hand: no ECI score
      biorisk: [],
      nuclear: [],
      cybersec: [],
      safeguards: [],
      autonomous: [],
      alignment: [],
      review: [],
      other: [
        { evaluator: "Domain experts", recurring: null, scope: "general red teaming (focus on risks with vision capabilities)", basis: "stated", source: "https://cdn.openai.com/papers/GPTV_System_Card.pdf#page=5" },
      ],
    },
    "GPT-4": {
      systemCard: "https://cdn.openai.com/papers/gpt-4-system-card.pdf",
      released: "2023-03-14",
      eciModels: ["GPT-4 (Mar 2023)"],
      biorisk: [
        { evaluator: "Domain experts", recurring: null, basis: "inferred", source: "https://cdn.openai.com/papers/gpt-4-system-card.pdf#page=12", note: "These experts are inferred to be external based on the context." },
      ],
      nuclear: [
        { evaluator: "Domain experts", recurring: null, basis: "inferred", source: "https://cdn.openai.com/papers/gpt-4-system-card.pdf#page=12", note: "These experts are inferred to be external based on the context." },
      ],
      cybersec: [
        { evaluator: "Domain experts", recurring: null, basis: "stated", source: "https://cdn.openai.com/papers/gpt-4-system-card.pdf#page=14" },
      ],
      safeguards: [],
      autonomous: [
        { evaluator: "METR", recurring: false, scope: "power seeking", basis: "stated", source: "https://cdn.openai.com/papers/gpt-4-system-card.pdf#page=15", note: "Conducted by the Alignment Research Center (ARC), whose evals team later became METR." },
      ],
      alignment: [],
      review: [
        { evaluator: "Domain experts", recurring: null, basis: "inferred", source: "https://cdn.openai.com/papers/gpt-4-system-card.pdf#page=19", note: "These experts are inferred to be external based on the context and the “recruited” language." },
      ],
      other: [
        { evaluator: "Domain experts", recurring: null, scope: "general red teaming", basis: "stated", source: "https://cdn.openai.com/papers/gpt-4-system-card.pdf#page=5" },
        { evaluator: "Domain experts", recurring: null, scope: "social engineering", basis: "inferred", source: "https://cdn.openai.com/papers/gpt-4-system-card.pdf#page=14", note: "These experts are inferred to be external based on the context." },
      ],
    },
  }
};

/**
 * Site metadata
 */
export const siteConfig = {
  title: "3P Eval Monitor",
  subtitle: "Tracking frontier AI labs’ third-party engagement for pre-deployment safety evaluations",
  lastUpdated: "12/22/2026",
  notesFull: `
  <p>The dashboard below reflects all publicly disclosed third-party safety evaluations I have found for major AI models released since 2023.</p>
  <br>
  <p>Scope/definitions:</p>

  <ul>
    <li>
      <strong>By “major AI model,”</strong> I mean large language models released by American “frontier labs”:
      Anthropic, Google DeepMind, Meta, OpenAI, and SpaceXSI (fka xAI).
      <ul>
        <li>
          This dashboard only includes <strong>language models</strong> (including multimodal), not image/video-only models like Nano Banana or Sora.
        </li>
      </ul>
    </li>

    <li>
      <strong>By “third-party safety evals,”</strong> I mean evals focused on safety/security risks
      (e.g., autonomous capabilities, CBRN knowledge/uplift, cybersecurity, etc.) performed by someone not permanently employed by the model developer.
      <ul>
        <li>
          This dashboard does not include third-party evals measuring pure performance in everyday tasks like language, math, coding, etc. (e.g., Epoch evaluating Grok 4’s math capabilities). However, it does include third-party evals measuring performance for purposes of making a risk classification (e.g., Anthropic’s Responsible Scaling Policy, Google DeepMind’s Frontier Safety Framework, OpenAI’s Preparedness Framework).
        </li>
        <li>
          <strong>This dashboard does not include evals designed in whole or in part by a third party but executed by the lab.</strong> The third party must have performed or meaningfully facilitated the eval. The one exception is the External Review category (see below), which is tracked separately and not counted as an eval. Reviewing model outputs (transcripts, etc.) counts as meaningful facilitation if the reviewer’s judgment helps determine the eval’s result. Merely advising on eval design or thresholds, or reviewing a lab’s conclusions, is External Review.
        </li>
        <li>
          This dashboard does not include crowd workers, or pilot users who only gave general feedback.
        </li>
        <li>
          Third parties whose role was merely to supply red teamers or uplift trial participants (i.e., as a sort of vendor or staffing intermediary) are not reflected in the chart. The people they supplied are listed instead (e.g., as individual red teamers).
        </li>
      </ul>
    </li>
  </ul>
 <br>
  <p>Dashboard explanation:</p>
  <ul>
    <li>
      Across the top, each lab has a dropdown listing all releases within scope (major large language models released since 2023), roughly newest to oldest. Switching to <strong>Lab focus</strong> shows all of one lab’s releases side by side.
      <ul>
        <li>
          A <strong>release</strong> is usually one system card (or whatever equivalent model documentation a lab releases), so models covered by the same card are grouped together. E.g., Claude Opus 4 and Sonnet 4 were discussed in one system card, so they show up together in the dropdown. Same for Gemini 2.X models, o3/o4-mini, etc. The exception is models that share a document but came out on different dates (e.g., GPT-6 Astra and GPT-6 Sol/Luna), which are listed separately.
        </li>
        <li>
          Below the dropdown is a link to the relevant documentation for the selected release (system card, blog post, technical paper, etc.).
        </li>
        <li>
          In Lab focus, a <strong>Lab’s top model</strong> tag means the release scored higher on the <a href="https://epoch.ai/eci" target="_blank" rel="noopener noreferrer">Epoch Capabilities Index</a> (ECI) than anything that lab had released before. An <strong>Overall frontier</strong> tag means it was within 5 ECI points of the best model from any lab at the time. Releases without an ECI score are tagged as “frontier” or “non-frontier” by hand. ECI data is from Epoch AI (CC BY 4.0).
        </li>
      </ul>      
    </li>
    <li>
      On the left side are the different categories of evals.
      <ul>
        <li>
          <strong>Chem/Bio, Radiological/Nuclear, and Cybersecurity</strong> cover what the model is capable of. Tests of whether protections in those areas hold up go under Safeguards and Robustness instead.
        </li>
        <li>
          <strong>Safeguards and Robustness</strong> covers attempts to get past a model’s protections in any domain, such as jailbreaks, prompt injections, and tests of classifiers.
        </li>
        <li>
          <strong>AI R&amp;D and Autonomy</strong> covers what a model can do on its own, including automating AI research. <strong>Alignment and Control</strong> covers whether it would act against its developers or users, and whether it could evade oversight.
        </li>
        <li>
          <strong>External Review</strong> covers third parties who advised on or reviewed a lab’s work without testing the model. These entries are shown here but are not counted as evaluations or engagements on the Data tab, except where noted in its Domains view.
        </li>
        <li>
          <strong>Other</strong> covers general red teaming with no single focus, plus areas with few evals so far, such as manipulation and model welfare.
        </li>
        <li>
          Each cell lists the third parties that performed that type of eval for that release. A party can appear more than once if it ran separate evals.
        </li>
        <li>
          Text under a party’s name shows what was tested within that category (e.g., cyber or bio safeguards) and, where the system card covers several models, which model was tested. “Model not specified” means the source does not say. If a release covers several models and none is named, I have left this area blank.
        </li>
        <li>
          Clicking on the party will send you to the source I used to determine this info (i.e., the system card, blog post, or paper discussing that release and evals performed on it).
        </li>
        <li>
          Dots next to the name of the third party denote a <strong>recurring engagement</strong> (i.e., that party has performed evals for that lab before, as of that release). Not tracked for unnamed individuals or organizations.
        </li>
        <li>
          <strong>Empty cells</strong> mean that (at least based on publicly available sources) a third party did not perform that type of eval for that release. <strong>This does not mean that type of eval was not run at all for that release</strong>, just that, if it was performed, it was not by a third party (or, if a third party did perform it, that was not disclosed publicly).
        </li>
      </ul>      
    </li>
    <li>
      Above the dashboard is a list of all third parties who have performed evals or external reviews for the releases on this site.
      <ul>
        <li>
          Evaluators are grouped by organization type: <strong>Private Organizations</strong> (non- and for-profit), <strong>Government Agencies</strong>, and <strong>Other</strong> (individuals and unidentified parties).
        </li>
        <li>
          <strong>Unidentified third parties</strong> means the lab disclosed third-party involvement but did not specify the party. Where a lab says how many there were, each gets its own entry.
        </li>
        <li>
          Clicking on a party will highlight their engagements among <strong>currently shown releases</strong> in the dashboard.
        </li>
      </ul>      
    </li>
 </ul> 
 <br>
 <p><strong>Classification methodology:</strong> Evaluator classifications are based on careful review of publicly available sources. Lab disclosures vary in specificity, and some eval engagements span multiple risk domains or are described ambiguously. Where judgment calls were required, I prioritized the primary focus of the engagement as described in the source material. If a source clearly describes testing in more than one category (e.g., both cyber capabilities and cyber safeguards), the evaluator is listed under each. Readers may reasonably reach different conclusions on certain classifications.</p>
 <br>
 <p><strong>Motivations/Why this matters:</strong> I believe third-party evals, probably at least in part by private organizations, may be an essential component of a workable frontier AI governance framework. AI labs can’t be trusted to govern themselves (as is currently occurring), and government agencies may not have the technical capacity or resources to evaluate every frontier model across every risk area on their own, so private evaluators could need to play a significant role. As this third-party evaluation ecosystem is developing, I wanted to understand which labs are seeking external evaluation, what risk domains are being tested, and which organizations are emerging as evaluators. I hope this can serve as a resource for thinking about how to incorporate third-party oversight into frontier AI governance.</p>
`,
};

/**
 * AI Safety Testing Tracker - Data (entry point; re-exports everything in src/data/)
 * 
 * EDITING GUIDE:
 * - To add a new lab: Create labs/<key>.js exporting { name, color, models }, then import it
 *   below and add it to labsData
 * - To add a new model: Add a new key to the lab's models object
 *   - released: "YYYY-MM-DD" (used by the Data tab's trend charts; "" if unknown)
 *   - eciModels: the release's model names exactly as they appear in eci_scores.csv
 *     ([] if Epoch hasn't scored it). "Lab's top model" and "Overall frontier" are
 *     worked out from these in src/eci.js
 *   - labTop / overallFrontier: optional, set by hand when there is no ECI score
 * - To add a test engagement: Add an entry to the appropriate category array
 * - The "recurring" flag indicates whether this evaluator had prior engagements with the lab
 *   as of this model's release (true = worked together before, false = first engagement,
 *   null = not tracked). Always use null for unnamed parties: Domain experts, Individual red
 *   teamers, Uplift trial participants, and Unidentified third party
 * 
 * Each evaluator entry:
 *   { evaluator: "Name", recurring: true/false/null, source: "URL to model card/report" }
 *   Optional:
 *   - scope: what was tested within the category, e.g. "cyber", "bio", "injection"
 *   - testedOn: which model was tested, for system cards that cover several models.
 *     "Unspecified" = the source doesn't say. Leave it out if not yet checked.
 */

import { anthropic } from './labs/anthropic';
import { google } from './labs/google';
import { meta } from './labs/meta';
import { openai } from './labs/openai';
import { xai } from './labs/xai';

export const labsData = { anthropic, google, meta, openai, xai };

export { testCategories, evaluators, evaluatorOrder } from './taxonomy';
export { siteConfig } from './site';
export { analysisContent } from './analysis';

import type { AIAnalysisResult, ReportCategory } from '@/types';

/**
 * SIMULATED AI service. This does not analyse images. It returns plausible
 * demo results after a delay so the reporting flow can be demonstrated
 * end-to-end. Replace `analyseImage` with a secure backend call (e.g. a
 * server-side Gemini request) when the integration is configured.
 */
const SIMULATED_RESULTS: Record<ReportCategory, AIAnalysisResult> = {
  'Road Damage': {
    category: 'Road Damage',
    subcategory: 'Pothole',
    description:
      'Surface defect detected in the carriageway with visible cracking around the edges. The depression appears to collect water, which suggests the base layer may be affected.',
    priority: 'high',
    confidence: 92,
    recommendedAction: 'Route to Roads & Transport for a field inspection and temporary infill.',
  },
  'Waste Management': {
    category: 'Waste Management',
    subcategory: 'Overflowing bins',
    description:
      'Refuse containers appear to be at or beyond capacity with spillage onto the surrounding area. The pattern is consistent with a missed or insufficient collection cycle.',
    priority: 'medium',
    confidence: 89,
    recommendedAction: 'Notify Waste Services and request an additional collection for this location.',
  },
  'Streetlight Problems': {
    category: 'Streetlight Problems',
    subcategory: 'Light not working',
    description:
      'The luminaire in frame appears unlit while neighbouring units are illuminated, suggesting a single-unit fault rather than a network outage.',
    priority: 'medium',
    confidence: 87,
    recommendedAction: 'Log a fault with the lighting operator for a night-time verification visit.',
  },
  'Water Leakage': {
    category: 'Water Leakage',
    subcategory: 'Supply pipe leak',
    description:
      'Continuous water discharge visible at a joint or fitting with wet spread across the adjacent surface. Estimated moderate flow with potential for subsurface erosion.',
    priority: 'high',
    confidence: 93,
    recommendedAction: 'Escalate to Water & Utilities as an active supply loss.',
  },
  'Damaged Footpaths': {
    category: 'Damaged Footpaths',
    subcategory: 'Cracked or sunken slab',
    description:
      'Vertical displacement and cracking in the paving with an estimated step of 40-60 mm. This presents a trip hazard on a pedestrian route.',
    priority: 'high',
    confidence: 91,
    recommendedAction: 'Schedule footway inspection and consider a temporary make-safe.',
  },
  'Drainage Problems': {
    category: 'Drainage Problems',
    subcategory: 'Blocked drain',
    description:
      'Drainage grate appears occluded by debris at what looks like a road low point. There is an elevated flooding risk during rainfall.',
    priority: 'high',
    confidence: 90,
    recommendedAction: 'Queue for the next jetting round and monitor during the next forecast event.',
  },
  'Public Infrastructure': {
    category: 'Public Infrastructure',
    subcategory: 'Damaged fixture',
    description:
      'Public street furniture or structure shows visible damage with exposed material. Integrity of the fixture appears compromised.',
    priority: 'medium',
    confidence: 85,
    recommendedAction: 'Inspect for safety and assign to the owning department for repair.',
  },
  Other: {
    category: 'Other',
    subcategory: 'Unclassified issue',
    description:
      'The image does not clearly match a standard category. A manual review is recommended to classify the issue correctly.',
    priority: 'medium',
    confidence: 62,
    recommendedAction: 'Send to the general triage queue for manual categorisation.',
  },
};

export const aiService = {
  analyseImage: async (file?: File | null): Promise<AIAnalysisResult> => {
    await new Promise((resolve) => setTimeout(resolve, 2600));
    if (file) {
      // Pick a deterministic-ish but varied demo result seeded by file name.
      const keys = Object.keys(SIMULATED_RESULTS) as ReportCategory[];
      let hash = 0;
      for (let i = 0; i < file.name.length; i++) hash = (hash * 31 + file.name.charCodeAt(i)) >>> 0;
      const base = SIMULATED_RESULTS[keys[hash % keys.length]];
      const jitter = (hash >> 3) % 7;
      return { ...base, confidence: Math.min(98, base.confidence - jitter + 2) };
    }
    const keys = Object.keys(SIMULATED_RESULTS) as ReportCategory[];
    return SIMULATED_RESULTS[keys[Math.floor(Math.random() * keys.length)]];
  },
};

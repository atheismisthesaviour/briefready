import type { ProjectType } from "../../types/database";

export interface MissingFieldRule {
  topic: string;
  label: string;
  /** Regex patterns that count as the client mentioning this topic. */
  patterns: RegExp[];
  missingDescription: string;
  question: string;
  priority: "high" | "medium" | "low";
}

export interface ProjectTypeConfig {
  id: ProjectType;
  label: string;
  shortDescription: string;
  enabled: boolean;
  missingFieldRules: MissingFieldRule[];
}

/**
 * Central registry for supported and planned BriefReady project types.
 * Only "website_development" is enabled in Round 1.
 * Future types can be added here without rewriting core application logic.
 */
export const PROJECT_TYPE_REGISTRY: Record<string, ProjectTypeConfig> = {
  website_development: {
    id: "website_development",
    label: "Website Development",
    shortDescription:
      "Marketing websites, portfolios, business sites, and landing pages.",
    enabled: true,
    missingFieldRules: [
      {
        topic: "budget",
        label: "Budget",
        patterns: [
          /\bbudget\b/i,
          /\$\s*\d/,
          /\b\d[\d,]*\s*(?:usd|eur|gbp|inr|dollars?|pounds?|euros?|rupees?|k)\b/i,
          /\bprice\s*range\b/i,
          /\bcost\b/i,
          /\bspend\b/i,
        ],
        missingDescription: "Budget range is not specified in the client request.",
        question: "What is your expected budget range for this website project?",
        priority: "high",
      },
      {
        topic: "deadline",
        label: "Deadline / Launch Date",
        patterns: [
          /\bdeadline\b/i,
          /\blaunch\b/i,
          /\bgo\s+live\b/i,
          /\blive\s+by\b/i,
          /\bdue\b/i,
          /\bby\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i,
          /\bwithin\s+\d+\s+(?:day|week|month)s?\b/i,
          /\bin\s+\d+\s+(?:day|week|month)s?\b/i,
        ],
        missingDescription: "Target launch date or timeline is not specified.",
        question: "What is your target launch date or preferred project timeline?",
        priority: "high",
      },
      {
        topic: "content_ownership",
        label: "Content & Assets",
        patterns: [
          /\bcopy(?:writing)?\b/i,
          /\bcontent\b/i,
          /\bphotos?\b/i,
          /\bphotography\b/i,
          /\bimages?\b/i,
          /\blogo\b/i,
          /\bbrand(?:ing)?\b/i,
          /\btext\b/i,
          /\bwrite\s+(?:the\s+)?(?:copy|text|content)\b/i,
        ],
        missingDescription:
          "Ownership of website copy, photos, and brand assets is not specified.",
        question:
          "Will you provide the final text copy, photos, and logo, or should content creation be included?",
        priority: "medium",
      },
      {
        topic: "hosting_domain",
        label: "Domain & Hosting",
        patterns: [
          /\bdomain\b/i,
          /\bhosting\b/i,
          /\bvercel\b/i,
          /\bnetlify\b/i,
          /\bwordpress\b/i,
          /\bwebflow\b/i,
          /\bsquarespace\b/i,
          /\bshopify\b/i,
          /\bcms\b/i,
          /\bserver\b/i,
          /\bdeploy(?:ment)?\b/i,
        ],
        missingDescription:
          "Domain name, hosting setup, and CMS preferences are not specified.",
        question:
          "Do you already have a domain, hosting provider, or preferred CMS/platform?",
        priority: "medium",
      },
      {
        topic: "target_audience",
        label: "Target Audience & Goal",
        patterns: [
          /\baudience\b/i,
          /\bcustomers?\b/i,
          /\bvisitors?\b/i,
          /\busers?\b/i,
          /\bconvert\b/i,
          /\bleads?\b/i,
          /\bgoal\b/i,
          /\bpurpose\b/i,
        ],
        missingDescription:
          "Primary target audience and main conversion goal are not clearly defined.",
        question:
          "Who is the primary audience for this website, and what main action should visitors take?",
        priority: "medium",
      },
      {
        topic: "revisions",
        label: "Revision Rounds & Maintenance",
        patterns: [
          /\brevisions?\b/i,
          /\bfeedback\s+rounds?\b/i,
          /\bmaintenance\b/i,
          /\bongoing\s+support\b/i,
          /\bupdates?\s+after\b/i,
        ],
        missingDescription:
          "Expected revision rounds and post-launch maintenance needs are not specified.",
        question:
          "How many design revision rounds do you expect, and will you need ongoing maintenance after launch?",
        priority: "low",
      },
    ],
  },
  // Future project types (intentionally disabled for Round 1):
  logo_design: {
    id: "logo_design",
    label: "Logo Design",
    shortDescription: "Planned for a future release.",
    enabled: false,
    missingFieldRules: [],
  },
  app_development: {
    id: "app_development",
    label: "App Development",
    shortDescription: "Planned for a future release.",
    enabled: false,
    missingFieldRules: [],
  },
  video_editing: {
    id: "video_editing",
    label: "Video Editing",
    shortDescription: "Planned for a future release.",
    enabled: false,
    missingFieldRules: [],
  },
  general_project: {
    id: "general_project",
    label: "General Project",
    shortDescription: "Planned for a future release.",
    enabled: false,
    missingFieldRules: [],
  },
};

export function getEnabledProjectTypes(): ProjectTypeConfig[] {
  return Object.values(PROJECT_TYPE_REGISTRY).filter((item) => item.enabled);
}

export function getProjectTypeConfig(projectType: ProjectType): ProjectTypeConfig {
  const config = PROJECT_TYPE_REGISTRY[projectType];
  if (!config || !config.enabled) {
    throw new Error(
      `Project type "${projectType}" is not enabled in this version of BriefReady.`
    );
  }
  return config;
}

export function isEnabledProjectType(value: string): value is ProjectType {
  const config = PROJECT_TYPE_REGISTRY[value];
  return Boolean(config && config.enabled);
}

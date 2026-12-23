/**
 * Deterministic rule definitions for Website Development requests.
 * Kept separate from engine execution so rules are easy to inspect and tune.
 */

export const ANALYSIS_VERSION = "1.0.0";

export const NEGATION_PATTERNS: RegExp[] = [
  /\b(?:do\s+not|don't|dont)\s+(?:need|want|require|include)\b/i,
  /\bno\s+[a-z][a-z0-9\s-]{1,40}\s+(?:is\s+)?(?:needed|required|necessary)\b/i,
  /\bnot\s+(?:needed|required|necessary|included|in\s+scope)\b/i,
  /\bout\s+of\s+scope\b/i,
  /\bexclude(?:d|s)?\b/i,
  /\bwithout\s+(?:a|an|any)?\s*[a-z]/i,
  /\bskip\s+(?:the\s+)?[a-z]/i,
  /^\s*no\s+(?:online\s+store|e-?commerce|checkout|blog|portal|login|payments?|cms|app|booking)\b/i,
];

export const CONDITIONAL_PATTERNS: RegExp[] = [
  /\bmaybe\b/i,
  /\bmight\b/i,
  /\bperhaps\b/i,
  /\bpossibly\b/i,
  /\boptional(?:ly)?\b/i,
  /\bnice\s+to\s+have\b/i,
  /\bif\s+(?:time|budget|possible|we\s+have|needed)\b/i,
  /\bdepending\s+on\b/i,
  /\blater\b/i,
  /\beventually\b/i,
  /\bdown\s+the\s+road\b/i,
  /\bfuture\s+(?:phase|release|version|update)\b/i,
  /\bphase\s*[2-9]\b/i,
  /\bthinking\s+about\b/i,
  /\bconsidering\b/i,
  /\bideally\b/i,
  /\bwould\s+love\s+to\b/i,
];

export const VAGUE_TERMS: Array<{ pattern: RegExp; term: string; question: string }> = [
  {
    pattern: /\b(?:modern|clean|sleek|minimal|cool|nice|fresh|premium|stunning|awesome|attractive|professional|eye-catching)\b/i,
    term: "subjective visual direction",
    question:
      "Can you share 2–3 reference websites that capture the visual style you have in mind?",
  },
  {
    pattern: /\b(?:soon|asap|quickly|urgent(?:ly)?|fast\s+turnaround|right\s+away|next\s+quarter|this\s+(?:spring|summer|fall|autumn|winter)|before\s+our\s+(?:spring|summer|fall|autumn|winter)\s+launch)\b/i,
    term: "vague timeline",
    question: "What exact calendar date is your target deadline or launch date?",
  },
  {
    pattern: /\b(?:load\s+fast|fast|performant|quick)\b/i,
    term: "unquantified performance goal",
    question:
      "Do you have specific performance targets (for example, mobile Core Web Vitals or Lighthouse score)?",
  },
  {
    pattern: /\b(?:accessible|accessibility)\b/i,
    term: "unspecified accessibility standard",
    question:
      "Do you require compliance with a specific accessibility standard such as WCAG 2.1 AA?",
  },
  {
    pattern: /\b(?:simple|easy\s+to\s+use|user-friendly|intuitive|flexible|scalable)\b/i,
    term: "broad usability phrase",
    question:
      "Which specific user flows or editing tasks should be simplest for visitors or your team?",
  },
  {
    pattern: /\b(?:around|approx(?:imately)?|roughly|about)\s*\$?\s*\d/i,
    term: "approximate constraint",
    question:
      "Is the stated budget or count a firm limit or an approximate target with flexibility?",
  },
  {
    pattern: /\b(?:etc\.?|and\s+so\s+on|and\s+more|stuff\s+like\s+that|similar\s+features?)\b/i,
    term: "open-ended scope phrasing",
    question:
      "Could you list the exact remaining items so we do not leave scope open-ended?",
  },
];

/** Explicit visual choices are requirements, not vague style adjectives. */
export const DESIGN_PREFERENCE_PATTERNS: RegExp[] = [
  /\\b(?:use|apply|keep|prefer|choose|stick\\s+to)\\b[^.!?]{0,100}\\b(?:red|blue|green|yellow|orange|purple|violet|pink|black|white|grey|gray|beige|brown|navy|teal|cyan|magenta|gold|silver|pastel|monochrome|earthy|warm|cool|#[0-9a-f]{3,8})\\b/i,
];

export const POSITIVE_COMMITMENT_PATTERNS: RegExp[] = [
  /\b(?:we\s+)?(?:need|require|want)\s+(?:a|an|the|to|\d)/i,
  /\bmust\s+(?:include|have|support|be)\b/i,
  /\bneeds?\s+to\s+(?:include|have|support|be)\b/i,
  /\bshould\s+(?:include|have|support)\b/i,
  /\bwill\s+(?:include|provide|supply|need)\b/i,
  /\binclude(?:s|d)?\b/i,
  /\bbuild(?:ing)?\s+(?:a|an|the|\d)/i,
  /\bredesign(?:ing)?\s+(?:our|the|a)/i,
  /\breplac(?:e|ing)\s+(?:our|the)/i,
  /\bbudget\s+is\b/i,
  /\blive\s+by\b/i,
];

export const DELIVERABLE_KEYWORDS: Array<{
  pattern: RegExp;
  title: string;
  description: string;
}> = [
  {
    pattern: /\b(\d+)\s*[- ]?page\s+(?:website|site)\b/i,
    title: "Multi-page responsive website layout",
    description: "Core pages structured according to the client's confirmed page count.",
  },
  {
    pattern: /\blanding\s+page\b/i,
    title: "Landing page design & build",
    description: "Focused single-page layout aligned to the stated goal.",
  },
  {
    pattern: /\b(?:project\s+)?gallery\b|\bportfolio\b/i,
    title: "Project gallery / portfolio section",
    description: "Structured showcase for client projects or photography.",
  },
  {
    pattern: /\bcontact\s+form\b|\binquiry\s+form\b/i,
    title: "Contact / inquiry form",
    description: "Form with validation and agreed delivery handling.",
  },
  {
    pattern: /\bmobile[- ]friendly\b|\bresponsive\b/i,
    title: "Mobile-responsive layouts",
    description: "Tested across phone, tablet, and desktop screen sizes.",
  },
  {
    pattern: /\bappointment\s+booking\b|\bonline\s+booking\b/i,
    title: "Online appointment booking flow",
    description: "Integration or link to the confirmed booking provider.",
  },
  {
    pattern: /\bpractitioner\s+bios?\b|\bteam\s+page\b|\babout\s+page\b/i,
    title: "Team / practitioner bio section",
    description: "Profile layout presenting key team members.",
  },
  {
    pattern: /\bservice\s+pages?\b/i,
    title: "Service detail pages",
    description: "Dedicated pages outlining the requested services.",
  },
  {
    pattern: /\bseo\b/i,
    title: "On-page SEO essentials",
    description: "Semantic headings, meta tags, and sitemap configuration.",
  },
  {
    pattern: /\bjournal\b|\bblog\b/i,
    title: "Journal / blog section",
    description: "Article listing and detail layout (confirm whether in scope).",
  },
  {
    pattern: /\bnewsletter\b|\bemail\s+signup\b/i,
    title: "Newsletter signup block",
    description: "Email capture form linked to the confirmed provider.",
  },
];

export const DEADLINE_PATTERNS: Array<{ pattern: RegExp; isVague: boolean }> = [
  {
    pattern: /\b(?:by|before)\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:,?\s*\d{4})?\b/gi,
    isVague: false,
  },
  {
    pattern: /\b(?:by|before)\s+\d{4}-\d{2}-\d{2}\b/gi,
    isVague: false,
  },
  {
    pattern: /\b(?:within|in)\s+\d+\s+(?:day|week|month)s?\b/gi,
    isVague: false,
  },
  {
    pattern: /\b(?:before\s+our\s+(?:spring|summer|fall|autumn|winter)\s+launch|next\s+quarter|soon|asap|this\s+(?:spring|summer|fall|autumn|winter))\b/gi,
    isVague: true,
  },
];

export const BUDGET_PATTERN =
  /\b(?:budget\s+(?:is|of|around|approx(?:imately)?|roughly)\s*(?:around|approx(?:imately)?|roughly|about)?\s*(?:\$|€|£|₹)?\s*\d[\d,]*(?:\.\d{1,2})?(?:\s*(?:[-–]|to)\s*(?:\$|€|£|₹)?\s*\d[\d,]*(?:\.\d{1,2})?)?(?:\s*(?:k|usd|eur|gbp|inr|dollars?|euros?|pounds?|rupees?))?|\$\s*\d[\d,]*(?:\.\d{1,2})?(?:\s*(?:[-–]|to)\s*\$?\s*\d[\d,]*(?:\.\d{1,2})?)?)/gi;

export const PAGE_COUNT_PATTERN = /\b(\d+)\s*[- ]?pages?\b/gi;

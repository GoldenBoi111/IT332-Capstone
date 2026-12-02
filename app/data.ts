import { bibliography, caseStudies } from "./research";

export const risks = [
  {
    id: "family-emergency",
    title: "Family emergency",
    summary: "A familiar voice can make a rushed request feel real.",
    detail:
      "Voice cloning can make a distress scam sound familiar. IC3 reports over $5 million in AI-linked distress-scam losses; that does not confirm cloned voices.",
    who: "The person sending money and the relative whose voice was copied.",
    action: "Hang up. Call a saved number.",
    source: "https://consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes",
    sourceLabel: "FTC family-emergency guidance",
  },
  {
    id: "financial-fraud",
    title: "Financial fraud",
    summary: "A convincing identity can be used to rush a transfer.",
    detail:
      "Cloned audio or altered video can support payment fraud. Keep callback and dual-approval controls in place.",
    who: "The employee sending funds and the person being impersonated.",
    action: "Call a known number. Require a second approver.",
    source: "https://www.justice.gov/usao-sdny/pr/three-foreign-nationals-arrested-and-charged-scheme-use-super-intelligence-defraud",
    sourceLabel: "U.S. DOJ case announcement",
  },
  {
    id: "image-impersonation",
    title: "Image impersonation",
    summary: "A generated face or altered image can support a false identity.",
    detail:
      "A generated photo or altered document can make a profile look real. An image does not prove who controls the account.",
    who: "People deceived and the person whose likeness is used.",
    action: "Verify elsewhere. Report the impersonating account.",
    source: "https://www.ic3.gov/PSA/2024/PSA241203",
    sourceLabel: "FBI IC3 AI fraud alert",
  },
  {
    id: "synthetic-identities",
    title: "Synthetic identities",
    summary: "False and real details can be combined into a plausible identity.",
    detail:
      "AI may make a false identity look plausible. Public reports do not count AI-created identities.",
    who: "Banks, people whose data is used, and affected customers.",
    action: "Use layered checks. Do not rely on one selfie or document.",
    source: "https://www.fincen.gov/system/files/shared/FinCEN-Alert-DeepFakes-Alert508FINAL.pdf",
    sourceLabel: "FinCEN alert to financial institutions",
  },
  {
    id: "detection-reporting-gaps",
    title: "Detection and reporting gaps",
    summary: "Most crime totals do not say whether synthetic media was involved.",
    detail:
      "Crime reports rarely record whether synthetic media was involved. Human detection results vary across study designs.",
    who: "Anyone interpreting a case or a crime statistic.",
    action: "Check the source, method, population, and limits.",
    source: "https://doi.org/10.1016/j.chbr.2024.100538",
    sourceLabel: "2024 human-detection meta-analysis",
  },
] as const;

export const cases = caseStudies;

export const aiReportBars = [
  { label: "Investment", value: 4356 },
  { label: "Extortion", value: 1764 },
  { label: "Personal data breach", value: 1204 },
  { label: "Phishing / spoofing", value: 803 },
  { label: "Harassment / stalking", value: 763 },
  { label: "Employment", value: 691 },
  { label: "Confidence / romance", value: 626 },
  { label: "Non-payment / non-delivery", value: 609 },
  { label: "Tech / customer support", value: 574 },
  { label: "Other", value: 504 },
  { label: "Identity theft", value: 460 },
  { label: "Government impersonation", value: 260 },
  { label: "Credit card / check fraud", value: 139 },
  { label: "Business email compromise", value: 135 },
] as const;

export const detectionBars = [
  { label: "All media", value: 55.54, lower: 48.87, upper: 62.10 },
  { label: "Audio", value: 62.08 },
  { label: "Video", value: 57.31 },
  { label: "Image", value: 53.16 },
  { label: "Text", value: 52.00 },
] as const;

export const sources = bibliography.map(item => ({ title: item.author + " (" + item.year + "). " + item.title, url: item.url, note: item.note }));

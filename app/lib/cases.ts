import { caseStudies } from "../research";
import { caseFilters } from "../case-details";
import { z } from "zod";

export const catalogQuery = z.object({
  q: z.string().trim().max(120).default(""),
  topic: z.string().refine(value => value === "image-impersonation" || value === "family-emergency" || caseFilters.some(([id]) => id === value), "Unknown topic").default("all"),
});

export function listCases(query: z.infer<typeof catalogQuery>) {
  const words = query.q.toLowerCase().split(/\s+/).filter(Boolean);
  return caseStudies.filter(item => {
    const topicMatches = query.topic === "all" || item.tags.includes(query.topic) || item.technologies.includes(query.topic);
    const text = [item.title, item.description, item.year, item.location, item.identity, item.target, item.channel, item.status, item.kind, item.aiEvidence, ...item.sequence.map(step => `${step.title} ${step.detail}`)].join(" ").toLowerCase();
    return topicMatches && words.every(word => text.includes(word));
  });
}

export function getCase(id: string) { return caseStudies.find(item => item.id === id); }

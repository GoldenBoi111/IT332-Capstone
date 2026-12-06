import { ArrowLeft, ArrowRight } from "lucide-react";

type LessonLink = { href: string; label: string };

export default function LessonNavigation({ previous, next }: { previous: LessonLink; next: LessonLink }) {
  return (
    <nav className="lesson-navigation" aria-label="Lesson navigation">
      <a className="button button-quiet" href={previous.href}><ArrowLeft className="inline-icon" aria-hidden="true" /> {previous.label}</a>
      <a className="button button-primary" href={next.href}>{next.label} <ArrowRight className="inline-icon" aria-hidden="true" /></a>
    </nav>
  );
}

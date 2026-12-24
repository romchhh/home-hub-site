"use client";

import { useRequest } from "@/context/RequestContext";
import { Pill } from "./Pill";

export function LandingActions({
  bookLabel,
  quoteLabel,
  topic,
}: {
  bookLabel: string;
  quoteLabel: string;
  topic: string;
}) {
  const { openRequest } = useRequest();
  return (
    <div className="landing-actions">
      <Pill
        className="door-cta door-cta--primary"
        onClick={() => openRequest({ intent: "visit", source: `Landing · ${topic} · Showroom visit` })}
      >
        {bookLabel}
      </Pill>
      <Pill
        outline
        className="door-cta door-cta--secondary"
        onClick={() => openRequest({ intent: "project", source: `Landing · ${topic}` })}
      >
        {quoteLabel}
      </Pill>
    </div>
  );
}

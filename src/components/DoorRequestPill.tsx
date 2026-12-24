"use client";

import { Pill } from "./Pill";
import { useRequest } from "@/context/RequestContext";

export function DoorRequestPill({
  label,
  modelName,
  className = "",
  intent = "model",
}: {
  label: string;
  modelName: string;
  className?: string;
  intent?: "model" | "visit";
}) {
  const { openRequest } = useRequest();
  return (
    <Pill
      className={className}
      onClick={() =>
        openRequest({
          intent,
          model: modelName,
          source: `${intent === "visit" ? "Showroom visit" : "Product page"} · ${modelName}`,
        })
      }
    >
      {label}
    </Pill>
  );
}

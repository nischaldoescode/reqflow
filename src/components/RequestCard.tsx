import type { RequestRecord, User } from "../types";
import { StatusBadge } from "./StatusBadge";

interface RequestCardProps {
  request: RequestRecord;
  creator?: User;
  selected: boolean;
  onSelect: () => void;
}

export function RequestCard({ request, creator, selected, onSelect }: RequestCardProps) {
  return (
    <button
      className={`request-row${selected ? " is-selected" : ""}`}
      type="button"
      aria-current={selected ? "true" : undefined}
      onClick={onSelect}
    >
      <span className="request-row-top">
        <span className="request-row-title">{request.title}</span>
        <StatusBadge status={request.status} />
      </span>
      <span className="request-row-description">{request.description}</span>
      <span className="request-row-meta">
        {creator?.label ?? "Creator"} <span aria-hidden="true">·</span>{" "}
        {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
          new Date(request.createdAt),
        )}
      </span>
    </button>
  );
}

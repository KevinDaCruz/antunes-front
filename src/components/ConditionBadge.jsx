import { CONDITION_STYLES } from "../constants/categories";

function ConditionBadge({ condition }) {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-ink bg-ink py-0.5 pr-2.5 pl-2 text-xs font-extrabold text-cream">
      <span
        className={`size-2 rounded-full ${CONDITION_STYLES[condition] ?? "bg-white"}`}
        aria-hidden="true"
      />
      {condition}
    </span>
  );
}

export default ConditionBadge;

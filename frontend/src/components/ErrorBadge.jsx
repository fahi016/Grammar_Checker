const badgeStyles = {
  spelling: "bg-red-600 text-white",
  grammar: "bg-orange-500 text-white",
  default: "bg-slate-600 text-white",
};

export default function ErrorBadge({ type }) {
  const classes = badgeStyles[type] || badgeStyles.default;
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${classes}`}>
      {type === "spelling" ? "Spelling" : "Grammar"}
    </span>
  );
}

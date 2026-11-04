const tones = {
  success: "bg-success/10 text-success",
  warn: "bg-gold/20 text-brand",
  danger: "bg-danger/10 text-danger",
  muted: "bg-muted/15 text-muted",
};

function StatusBadge({ tone = "muted", children }) {
  return (
    <span className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${tones[tone]}`}>
      {children}
    </span>
  );
}

export default StatusBadge;
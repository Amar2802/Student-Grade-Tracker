export default function CircularGauge({
  value = 0,
  max = 100,
  label = "",
  sublabel = "",
  color = "#0284C7",
}) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(max, Math.max(0, Number(value) || 0));
  const ratio = max > 0 ? clamped / max : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="neu-gauge-outer">
      <svg className="neu-gauge-svg" width="112" height="112" viewBox="0 0 112 112">
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.18)"
          strokeWidth="8"
        />
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <div className="neu-gauge-inner">
        <span className="fw-bold fs-6" style={{ lineHeight: 1.1 }}>
          {label}
        </span>
        {sublabel && (
          <span className="text-muted" style={{ fontSize: "0.68rem" }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

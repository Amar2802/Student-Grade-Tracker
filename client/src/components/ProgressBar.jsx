import { getProgressBarClass } from "../utils/gradeUtils";

export default function ProgressBar({ percentage }) {
  const barClass = getProgressBarClass(percentage);
  return (
    <div className="d-flex align-items-center gap-2">
      <div className="progress progress-thin flex-grow-1">
        <div
          className={`progress-bar ${barClass}`}
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        ></div>
      </div>
      <span className="small fw-semibold">{percentage}%</span>
    </div>
  );
}

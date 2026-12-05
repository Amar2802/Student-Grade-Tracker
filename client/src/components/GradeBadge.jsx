import { getGradeBadgeClass } from "../utils/gradeUtils";

export default function GradeBadge({ grade, className = "" }) {
  const badgeClass = getGradeBadgeClass(grade);
  return <span className={`badge ${badgeClass} ${className}`}>{grade}</span>;
}

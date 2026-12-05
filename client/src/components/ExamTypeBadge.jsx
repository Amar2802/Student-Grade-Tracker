import { getExamTypeStyle } from "../utils/gradeUtils";

export default function ExamTypeBadge({ examType }) {
  const style = getExamTypeStyle(examType);
  return (
    <span
      className="badge fw-semibold"
      style={{
        backgroundColor: style.bg,
        color: style.text,
        border: `1px solid ${style.text}33`,
      }}
    >
      {examType}
    </span>
  );
}

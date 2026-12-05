export default function FlashAlert({ flash, onClose }) {
  if (!flash || !flash.message) return null;

  const iconMap = {
    success: "bi-check-circle-fill",
    danger: "bi-exclamation-triangle-fill",
    warning: "bi-exclamation-circle-fill",
    info: "bi-info-circle-fill",
  };
  const icon = iconMap[flash.type] || "bi-info-circle-fill";

  return (
    <div
      className={`alert alert-${flash.type || "info"} alert-dismissible fade show d-flex align-items-center gap-2`}
      role="alert"
    >
      <i className={`bi ${icon}`}></i>
      <span>{flash.message}</span>
      <button
        type="button"
        className="btn-close"
        aria-label="Close"
        onClick={onClose}
      ></button>
    </div>
  );
}

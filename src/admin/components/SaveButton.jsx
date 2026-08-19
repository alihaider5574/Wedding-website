export default function SaveButton({ onClick, saving, label = 'Save Changes', className = '' }) {
  return (
    <button
      className={`admin-save-btn ${saving ? 'admin-save-btn--saving' : ''} ${className}`}
      onClick={onClick}
      disabled={saving}
      type="button"
    >
      {saving ? (
        <>
          <span className="admin-save-btn__spinner" />
          Saving…
        </>
      ) : label}
    </button>
  );
}

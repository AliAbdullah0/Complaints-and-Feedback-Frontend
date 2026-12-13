export default function PageLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="page-spinner"></div>
        <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Loading...</p>
      </div>
    </div>
  );
}

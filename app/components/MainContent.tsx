export default function MainContent({ children }: { children: React.ReactNode }) {
  return (
    <main className="fixed left-[224px] top-14 right-0 bottom-0 overflow-y-auto bg-[#0F1011] lg:left-[224px] left-0">
      <div className="p-4 lg:p-6">
        {children}
      </div>
    </main>
  );
}

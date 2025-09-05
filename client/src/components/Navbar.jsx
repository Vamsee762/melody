export default function Navbar({ title }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 sticky top-0 z-20 bg-slate-900/80 backdrop-blur border-b border-slate-800">
      <h2 className="text-2xl font-bold">{title}</h2>
    </div>
  );
}

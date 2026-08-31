export function Emblema({ className = 'h-10 w-10' }) {
  return <img src="/emblema.png" alt="Flete Federal Argentino" className={`${className} rounded-xl object-contain`} />;
}

export function LogoCompleto({ className = 'w-64' }) {
  return <img src="/logo.png" alt="Flete Federal Argentino - Logística Integral Nacional" className={className} />;
}

export function MarcaHorizontal({ compacto = false }) {
  return (
    <div className="flex items-center gap-3">
      <Emblema className={compacto ? 'h-9 w-9' : 'h-11 w-11'} />
      <div className="leading-tight">
        <p className={`font-extrabold uppercase tracking-tight text-federal-800 ${compacto ? 'text-sm' : 'text-base'}`}>
          Flete Federal
        </p>
        <p className={`font-extrabold uppercase tracking-tight text-federal-600 ${compacto ? 'text-sm' : 'text-base'}`}>
          Argentino
        </p>
      </div>
    </div>
  );
}

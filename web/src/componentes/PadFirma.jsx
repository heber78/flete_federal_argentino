import { useEffect, useRef, useState } from 'react';
import { Eraser } from 'lucide-react';

export default function PadFirma({ onCambio }) {
  const canvasRef = useRef(null);
  const dibujando = useRef(false);
  const [vacio, setVacio] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const escala = window.devicePixelRatio || 1;
    const ancho = canvas.offsetWidth;
    const alto = canvas.offsetHeight;
    canvas.width = ancho * escala;
    canvas.height = alto * escala;
    const ctx = canvas.getContext('2d');
    ctx.scale(escala, escala);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f3253';
  }, []);

  const punto = (evento) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: evento.clientX - rect.left, y: evento.clientY - rect.top };
  };

  const empezar = (evento) => {
    evento.preventDefault();
    dibujando.current = true;
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = punto(evento);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const mover = (evento) => {
    if (!dibujando.current) return;
    evento.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = punto(evento);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const terminar = () => {
    if (!dibujando.current) return;
    dibujando.current = false;
    setVacio(false);
    onCambio?.(canvasRef.current.toDataURL('image/png'));
  };

  const limpiar = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setVacio(true);
    onCambio?.(null);
  };

  return (
    <div>
      <canvas
        ref={canvasRef}
        className="h-40 w-full touch-none rounded-xl border-2 border-dashed border-federal-200 bg-federal-50/40"
        onPointerDown={empezar}
        onPointerMove={mover}
        onPointerUp={terminar}
        onPointerLeave={terminar}
      />
      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-federal-400">
          {vacio ? 'Firmá con el dedo o el mouse dentro del recuadro' : 'Firma registrada'}
        </p>
        <button type="button" onClick={limpiar} className="flex items-center gap-1 text-xs font-semibold text-federal-600">
          <Eraser size={14} /> Borrar
        </button>
      </div>
    </div>
  );
}

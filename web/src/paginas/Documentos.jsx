import { useEffect, useState } from 'react';
import { FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { Alerta, Campo, Cargando, Modal, Vacio } from '../componentes/Ui.jsx';
import { fecha, paraInput } from '../lib/formato.js';

const INICIAL = { tipo: '', numero: '', categoria: '', emitidoEn: '', venceEn: '', observacion: '' };

const VIGENCIA = {
  vigente: { texto: 'Vigente', clase: 'bg-emerald-100 text-emerald-700' },
  por_vencer: { texto: 'Por vencer', clase: 'bg-sol-500/25 text-sol-600' },
  vencido: { texto: 'Vencido', clase: 'bg-red-100 text-red-600' },
};

export default function Documentos() {
  const [documentos, setDocumentos] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(INICIAL);
  const [error, setError] = useState('');

  const traer = () =>
    api('/documentos').then((datos) => {
      setDocumentos(datos.documentos);
      setTipos(datos.tipos);
      setCategorias(datos.categorias);
    });

  useEffect(() => {
    traer().finally(() => setCargando(false));
  }, []);

  const abrirNuevo = () => {
    setEditando(null);
    setForm({ ...INICIAL, tipo: tipos[0] || '' });
    setError('');
    setModal(true);
  };

  const abrirEdicion = (doc) => {
    setEditando(doc);
    setForm({
      tipo: doc.tipo,
      numero: doc.numero,
      categoria: doc.categoria || '',
      emitidoEn: paraInput(doc.emitidoEn),
      venceEn: paraInput(doc.venceEn),
      observacion: doc.observacion || '',
    });
    setError('');
    setModal(true);
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    setError('');
    const cuerpo = {
      ...form,
      categoria: form.categoria || null,
      emitidoEn: form.emitidoEn || null,
      observacion: form.observacion || null,
    };
    try {
      if (editando) await api(`/documentos/${editando.id}`, { metodo: 'PUT', cuerpo });
      else await api('/documentos', { metodo: 'POST', cuerpo });
      await traer();
      setModal(false);
    } catch (e) {
      setError(e.message);
    }
  };

  const eliminar = async (doc) => {
    if (!window.confirm(`¿Eliminar ${doc.tipo}?`)) return;
    await api(`/documentos/${doc.id}`, { metodo: 'DELETE' });
    traer();
  };

  const cambiar = (campo) => (evento) => setForm((prev) => ({ ...prev, [campo]: evento.target.value }));

  if (cargando) return <Cargando />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-federal-800">Licencias y documentación</h1>
        <button type="button" className="btn-primary" onClick={abrirNuevo}>
          <Plus size={16} /> Agregar
        </button>
      </div>

      {documentos.length === 0 ? (
        <Vacio icono={FileText} titulo="Sin documentación cargada" detalle="Subí tu licencia, LiNTI, CNRT y pólizas." />
      ) : (
        <div className="space-y-3">
          {documentos.map((doc) => {
            const estado = VIGENCIA[doc.vigencia];
            return (
              <div key={doc.id} className="card flex items-center justify-between gap-3 p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-federal-800">{doc.tipo}</p>
                    <span className={`chip ${estado.clase}`}>{estado.texto}</span>
                    {doc.categoria ? <span className="chip bg-federal-100 text-federal-700">Cat. {doc.categoria}</span> : null}
                  </div>
                  <p className="text-sm text-federal-500">N° {doc.numero}</p>
                  <p className="text-xs text-federal-400">
                    Vence {fecha(doc.venceEn)}
                    {doc.diasParaVencer >= 0 ? ` · en ${doc.diasParaVencer} días` : ` · hace ${Math.abs(doc.diasParaVencer)} días`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => abrirEdicion(doc)} className="rounded-lg p-2 text-federal-500 hover:bg-federal-50">
                    <Pencil size={16} />
                  </button>
                  <button type="button" onClick={() => eliminar(doc)} className="rounded-lg p-2 text-red-500 hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal abierto={modal} titulo={editando ? 'Editar documento' : 'Nuevo documento'} onCerrar={() => setModal(false)}>
        <form onSubmit={guardar} className="space-y-3">
          <Alerta>{error}</Alerta>
          <Campo etiqueta="Tipo">
            <select className="input" value={form.tipo} onChange={cambiar('tipo')}>
              {tipos.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Campo>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo etiqueta="Número">
              <input className="input" value={form.numero} onChange={cambiar('numero')} required />
            </Campo>
            <Campo etiqueta="Categoría (licencias)">
              <select className="input" value={form.categoria} onChange={cambiar('categoria')}>
                <option value="">No aplica</option>
                {categorias.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Emitido el">
              <input type="date" className="input" value={form.emitidoEn} onChange={cambiar('emitidoEn')} />
            </Campo>
            <Campo etiqueta="Vence el">
              <input type="date" className="input" value={form.venceEn} onChange={cambiar('venceEn')} required />
            </Campo>
          </div>
          <Campo etiqueta="Observaciones">
            <textarea className="input h-20" value={form.observacion} onChange={cambiar('observacion')} />
          </Campo>
          <button type="submit" className="btn-primary w-full">
            Guardar documento
          </button>
        </form>
      </Modal>
    </div>
  );
}

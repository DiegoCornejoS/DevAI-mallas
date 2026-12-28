import { useEffect, useState, type FormEvent } from 'react';
import {
  createQuote,
  fetchQuotes,
  fetchTariff,
  rectifyMeasurements,
  updateTariff,
  type QuoteView,
  type Role,
  type Space,
  type Tariff,
} from './api';

const formatClp = (value: number) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value);

export function App() {
  const [role, setRole] = useState<Role>('admin');
  const [quotes, setQuotes] = useState<QuoteView[]>([]);
  const [selectedQuoteId, setSelectedQuoteId] = useState<number | null>(null);
  const [tariff, setTariff] = useState<Tariff | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Nueva cotización
  const [customerName, setCustomerName] = useState('');
  const [pillars, setPillars] = useState('0');
  const [spaces, setSpaces] = useState<Array<{ lengthM: string; widthM: string }>>([
    { lengthM: '2.3', widthM: '2.7' },
  ]);

  // Rectificación
  const [rectifySpaces, setRectifySpaces] = useState<Array<{ lengthM: string; widthM: string }>>([]);

  // Editor tarifa
  const [tariffForm, setTariffForm] = useState({
    minimumPrice: '79000',
    pricePerMeter: '6500',
    pricePerPillar: '20000',
  });

  const selectedQuote = quotes.find((q) => q.id === selectedQuoteId) ?? null;

  async function loadData(activeRole: Role) {
    setError(null);
    try {
      const list = await fetchQuotes(activeRole);
      setQuotes(list);
      if (activeRole === 'admin') {
        const currentTariff = await fetchTariff(activeRole);
        setTariff(currentTariff);
        setTariffForm({
          minimumPrice: String(currentTariff.minimumPrice),
          pricePerMeter: String(currentTariff.pricePerMeter),
          pricePerPillar: String(currentTariff.pricePerPillar),
        });
      } else {
        setTariff(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar datos');
    }
  }

  useEffect(() => {
    void loadData(role);
  }, [role]);

  useEffect(() => {
    if (selectedQuote) {
      setRectifySpaces(
        selectedQuote.spaces.map((s) => ({
          lengthM: String(s.lengthM),
          widthM: String(s.widthM),
        })),
      );
    } else {
      setRectifySpaces([]);
    }
  }, [selectedQuote?.id]);

  function parseSpaces(rows: Array<{ lengthM: string; widthM: string }>): Space[] {
    return rows.map((r) => ({
      lengthM: Number(r.lengthM),
      widthM: Number(r.widthM),
    }));
  }

  async function handleCreateQuote(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const created = await createQuote(role, {
        customerName,
        spaces: parseSpaces(spaces),
        pillars: Number(pillars),
      });
      setMessage(
        `Cotización #${created.id} creada (${created.linearMeters} ML${
          created.price !== undefined ? ` — ${formatClp(created.price)}` : ''
        }).`,
      );
      setCustomerName('');
      setPillars('0');
      setSpaces([{ lengthM: '', widthM: '' }]);
      await loadData(role);
      setSelectedQuoteId(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear cotización');
    }
  }

  async function handleUpdateTariff(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const updated = await updateTariff(role, {
        minimumPrice: Number(tariffForm.minimumPrice),
        pricePerMeter: Number(tariffForm.pricePerMeter),
        pricePerPillar: Number(tariffForm.pricePerPillar),
      });
      setTariff(updated);
      setMessage('Tarifa vigente actualizada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar tarifa');
    }
  }

  async function handleRectify(e: FormEvent) {
    e.preventDefault();
    if (!selectedQuote) return;
    setError(null);
    setMessage(null);
    try {
      const updated = await rectifyMeasurements(role, selectedQuote.id, parseSpaces(rectifySpaces));
      setMessage(
        `Cotización #${updated.id} rectificada a ${updated.linearMeters} ML${
          updated.price !== undefined ? ` (${formatClp(updated.price)})` : ''
        }.`,
      );
      await loadData(role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al rectificar medidas');
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Cotizador de Mallas de Seguridad</h1>
          <p className="subtitle">Gestión de cotizaciones, tarifas históricas y rectificaciones en terreno</p>
        </div>
        <div className="role-switch">
          <label htmlFor="role-select">Rol activo:</label>
          <select
            id="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            <option value="admin">Administrador (admin)</option>
            <option value="installer">Instalador (installer)</option>
          </select>
        </div>
      </header>

      {error && <div className="alert error" role="alert">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      {role === 'admin' && (
        <div className="grid">
          <section className="card">
            <h2>Nueva cotización</h2>
            <form onSubmit={handleCreateQuote}>
              <label>
                Cliente
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ana Pérez"
                />
              </label>

              <div className="spaces-list">
                <strong>Espacios (metros, máx. 2 decimales)</strong>
                {spaces.map((space, idx) => (
                  <div className="space-row" key={idx}>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Largo (m)"
                      value={space.lengthM}
                      onChange={(e) => {
                        const copy = [...spaces];
                        copy[idx] = { ...copy[idx], lengthM: e.target.value };
                        setSpaces(copy);
                      }}
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Ancho (m)"
                      value={space.widthM}
                      onChange={(e) => {
                        const copy = [...spaces];
                        copy[idx] = { ...copy[idx], widthM: e.target.value };
                        setSpaces(copy);
                      }}
                    />
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setSpaces(spaces.filter((_, i) => i !== idx))}
                    >
                      Quitar
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setSpaces([...spaces, { lengthM: '', widthM: '' }])}
                >
                  + Agregar espacio
                </button>
              </div>

              <label>
                Pilares
                <input
                  type="number"
                  step="1"
                  value={pillars}
                  onChange={(e) => setPillars(e.target.value)}
                />
              </label>

              <button type="submit">Crear cotización</button>
            </form>
          </section>

          <section className="card">
            <h2>Tarifa vigente</h2>
            {tariff && (
              <p className="muted">
                Actual: Mínimo {formatClp(tariff.minimumPrice)} | {formatClp(tariff.pricePerMeter)}/ML |{' '}
                {formatClp(tariff.pricePerPillar)}/pilar
              </p>
            )}
            <form onSubmit={handleUpdateTariff}>
              <label>
                Precio mínimo (CLP)
                <input
                  type="number"
                  step="1"
                  value={tariffForm.minimumPrice}
                  onChange={(e) => setTariffForm({ ...tariffForm, minimumPrice: e.target.value })}
                />
              </label>
              <label>
                Precio por ML (CLP)
                <input
                  type="number"
                  step="1"
                  value={tariffForm.pricePerMeter}
                  onChange={(e) => setTariffForm({ ...tariffForm, pricePerMeter: e.target.value })}
                />
              </label>
              <label>
                Precio por pilar (CLP)
                <input
                  type="number"
                  step="1"
                  value={tariffForm.pricePerPillar}
                  onChange={(e) => setTariffForm({ ...tariffForm, pricePerPillar: e.target.value })}
                />
              </label>
              <button type="submit">Actualizar tarifa</button>
            </form>
          </section>
        </div>
      )}

      <div className="grid">
        <section className="card">
          <h2>Cotizaciones ({quotes.length})</h2>
          {quotes.length === 0 ? (
            <p className="muted">No hay cotizaciones registradas.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th>ML</th>
                  <th>Pilares</th>
                  {role === 'admin' && <th>Precio</th>}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((q) => (
                  <tr key={q.id} className={q.id === selectedQuoteId ? 'selected' : ''}>
                    <td>{q.id}</td>
                    <td>{q.customerName}</td>
                    <td>{q.linearMeters}</td>
                    <td>{q.pillars}</td>
                    {role === 'admin' && <td>{q.price !== undefined ? formatClp(q.price) : '—'}</td>}
                    <td>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setSelectedQuoteId(q.id)}
                      >
                        Ver / Rectificar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2>Detalle y rectificación</h2>
          {!selectedQuote ? (
            <p className="muted">Selecciona una cotización para ver el detalle o rectificar sus medidas.</p>
          ) : (
            <div>
              <p>
                <strong>#{selectedQuote.id} — {selectedQuote.customerName}</strong>
              </p>
              <p>
                Metros lineales: <strong>{selectedQuote.linearMeters} ML</strong> | Pilares:{' '}
                <strong>{selectedQuote.pillars}</strong>
              </p>
              {role === 'admin' && selectedQuote.price !== undefined && (
                <p>
                  Precio: <strong>{formatClp(selectedQuote.price)}</strong>
                </p>
              )}
              {role === 'admin' && selectedQuote.tariff && (
                <p className="muted">
                  Tarifa histórica: Mín. {formatClp(selectedQuote.tariff.minimumPrice)} |{' '}
                  {formatClp(selectedQuote.tariff.pricePerMeter)}/ML |{' '}
                  {formatClp(selectedQuote.tariff.pricePerPillar)}/pilar
                </p>
              )}

              <form onSubmit={handleRectify}>
                <div className="spaces-list">
                  <strong>Rectificar medidas</strong>
                  {rectifySpaces.map((space, idx) => (
                    <div className="space-row" key={idx}>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Largo (m)"
                        value={space.lengthM}
                        onChange={(e) => {
                          const copy = [...rectifySpaces];
                          copy[idx] = { ...copy[idx], lengthM: e.target.value };
                          setRectifySpaces(copy);
                        }}
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Ancho (m)"
                        value={space.widthM}
                        onChange={(e) => {
                          const copy = [...rectifySpaces];
                          copy[idx] = { ...copy[idx], widthM: e.target.value };
                          setRectifySpaces(copy);
                        }}
                      />
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setRectifySpaces(rectifySpaces.filter((_, i) => i !== idx))}
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setRectifySpaces([...rectifySpaces, { lengthM: '', widthM: '' }])}
                  >
                    + Agregar espacio
                  </button>
                </div>
                <button type="submit">Guardar rectificación</button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

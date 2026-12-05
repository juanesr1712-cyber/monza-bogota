  import { useState, useEffect } from 'react'
  import { supabase } from './supabase'

  const POSICIONES = [
    'Portero',
    'Defensa Central',
    'Lateral',
    'Medio Campo Defensivo',
    'Medio Campo',
    'Medio Campo Ofensivo',
    'Extremo',
    'Delantero',
  ]

  const COLORES_POSICION = {
    'Portero': 'bg-yellow-500',
    'Defensa Central': 'bg-blue-600',
    'Lateral': 'bg-blue-400',
    'Medio Campo Defensivo': 'bg-green-700',
    'Medio Campo': 'bg-green-500',
    'Medio Campo Ofensivo': 'bg-green-400',
    'Extremo': 'bg-orange-500',
    'Delantero': 'bg-red-500',
  }

  function PuntajeBadge({ puntaje }) {
    const color =
      puntaje >= 80 ? 'bg-emerald-500' :
      puntaje >= 60 ? 'bg-yellow-400' :
      'bg-red-400'
    return (
      <span className={`${color} text-white text-xs font-bold px-2 py-1 rounded-full`}>
        {puntaje}/100
      </span>
    )
  }

 function TarjetaJugador({ jugador, onEditar, onEliminar, esAdmin, onVer, convocatorias }) {
    const colorPos = COLORES_POSICION[jugador.posicion_principal] || 'bg-gray-500'
const partidosConvocado = convocatorias ? convocatorias.filter(c => c.jugador_id === jugador.id) : []
    const secundarias = jugador.posiciones_secundarias
      ? jugador.posiciones_secundarias.split(',').map(p => p.trim()).filter(Boolean)
      : []

    return (
      <div className="bg-gray-800 rounded-2xl p-4 flex flex-col gap-3 shadow-lg border border-gray-700 hover:border-gray-500 transition-all">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
         <div className="w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center text-2xl font-bold text-white overflow-hidden">
  {jugador.foto_url
    ? <img src={jugador.foto_url} className="w-full h-full object-cover" />
    : jugador.nombre.charAt(0).toUpperCase()
  }
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-tight">{jugador.nombre}</p>
              <span className={`${colorPos} text-white text-xs px-2 py-0.5 rounded-full`}>
                {jugador.posicion_principal}
              </span>
            </div>
          </div>
          {esAdmin && <PuntajeBadge puntaje={jugador.puntaje} />}
        </div>

        {partidosConvocado.length > 0  && (
  <div className="flex flex-wrap gap-1">
    {partidosConvocado.map(c => (
      <span key={c.partido_id} className="bg-green-800 text-green-300 text-xs px-2 py-0.5 rounded-full">
        ✓ vs {c.partidos?.rival}
      </span>
    ))}
  </div>
)}
          <div className="flex flex-wrap gap-1">
            {secundarias.map(pos => (
              <span key={pos} className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full">
                {pos}
              </span>
            ))}
          </div>
          

             <div className="flex items-center gap-1 mt-1">
  {jugador.torneo_id ? (
    <>
      <span className="text-purple-400 text-xs">🏆</span>
      <span className="text-purple-300 text-xs">{jugador.torneos?.nombre}</span>
    </>
  ) : (
    <span className="text-gray-500 text-xs">Agente libre</span>
  )}
</div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-gray-900 rounded-lg p-2">
            <p className="text-emerald-400 font-semibold text-xs mb-1">✓ Habilidades</p>
            <p className="text-gray-300 text-xs">{jugador.habilidades || '—'}</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-2">
            <p className="text-red-400 font-semibold text-xs mb-1">✗ Debilidades</p>
            <p className="text-gray-300 text-xs">{jugador.debilidades || '—'}</p>
          </div>
        </div>

        <div className="flex gap-2 mt-1">
  <button onClick={() => onVer(jugador)} className="bg-blue-800 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm transition-colors">
    👁 Ver
  </button>
  {esAdmin && (
    <>
          <button
            onClick={() => onEditar(jugador)}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-sm py-1.5 rounded-lg transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onEliminar(jugador.id)}
            className="flex-1 bg-red-900 hover:bg-red-700 text-white text-sm py-1.5 rounded-lg transition-colors"
          >
                   Eliminar
               </button>
            </>)}
      </div>
    </div>
  )
}

  function FormularioJugador({ inicial, onGuardar, onCancelar, torneos }) {
  const [form, setForm] = useState({
  cedula: inicial?.cedula || '',
  nombre: inicial?.nombre || '',
  posicion_principal: inicial?.posicion_principal || POSICIONES[0],
  posiciones_secundarias: inicial?.posiciones_secundarias || '',
  habilidades: inicial?.habilidades || '',
  debilidades: inicial?.debilidades || '',
  puntaje: inicial?.puntaje ?? 70,
  torneo_id: inicial?.torneo_id || '',
  foto_url: inicial?.foto_url || '',
})

    const handleChange = (e) => {
      const { name, value } = e.target
      setForm(prev => ({ ...prev, [name]: value }))
    }

    const handleSecundarias = (pos) => {
      const actuales = form.posiciones_secundarias
        ? form.posiciones_secundarias.split(',').map(p => p.trim()).filter(Boolean)
        : []
      const nueva = actuales.includes(pos)
        ? actuales.filter(p => p !== pos)
        : [...actuales, pos]
      setForm(prev => ({ ...prev, posiciones_secundarias: nueva.join(', ') }))
    }

    const secundariasActuales = form.posiciones_secundarias
      ? form.posiciones_secundarias.split(',').map(p => p.trim()).filter(Boolean)
      : []

    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-gray-700 max-h-[90vh] overflow-y-auto">
          <h2 className="text-white text-xl font-bold mb-4">
            {inicial ? 'Editar Jugador' : 'Agregar Jugador'}
          </h2>

          <div className="flex flex-col gap-3">
          <div>
    <label className="text-gray-400 text-sm mb-1 block">Cédula</label>
    <input
      name="cedula"
      value={form.cedula || ''}
      onChange={handleChange}
      className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none"
      placeholder="Número de cédula"
    />
  </div>
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Nombre</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none"
                placeholder="Nombre del jugador"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-1 block">Posición Principal</label>
              <select
                name="posicion_principal"
                value={form.posicion_principal}
                onChange={handleChange}
                className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none"
              >
                {POSICIONES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Posiciones Secundarias</label>
              <div className="flex flex-wrap gap-2">
                {POSICIONES.filter(p => p !== form.posicion_principal).map(pos => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => handleSecundarias(pos)}
                    className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                      secundariasActuales.includes(pos)
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-1 block">Habilidades</label>
              <textarea
                name="habilidades"
                value={form.habilidades}
                onChange={handleChange}
                rows={2}
                className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none resize-none"
                placeholder="Ej: Buen regate, velocidad..."
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-1 block">Debilidades</label>
              <textarea
                name="debilidades"
                value={form.debilidades}
                onChange={handleChange}
                rows={2}
                className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none resize-none"
                placeholder="Ej: Juego aéreo, pie izquierdo..."
              />
            </div>




            <div>
              <label className="text-gray-400 text-sm mb-1 block">
                Puntaje General: <span className="text-white font-bold">{form.puntaje}</span>
              </label>
              <input
                type="range"
                name="puntaje"
                min="0"
                max="100"
                value={form.puntaje}
                onChange={handleChange}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0</span><span>50</span><span>100</span>
              </div>
            </div>
        <div>
    <label className="text-gray-400 text-sm mb-1 block">Torneo Actual</label>
    <select
      name="torneo_id"
      value={form.torneo_id || ''}
      onChange={handleChange}
      className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none"
    >
      <option value="">Sin torneo</option>
      {torneos.map(t => (
        <option key={t.id} value={t.id}>{t.nombre}</option>
      ))}
    </select>
  </div>
          </div>

          <div>
  <label className="text-gray-400 text-sm mb-1 block">Foto del jugador</label>
  <input
    type="file"
    accept="image/*"
    onChange={async (e) => {
      const archivo = e.target.files[0]
      if (!archivo) return
      const nombre = `${Date.now()}_${archivo.name}`
      const { error } = await supabase.storage
        .from('jugadores')
        .upload(nombre, archivo)
      if (error) return alert('Error subiendo foto: ' + error.message)
      const { data } = supabase.storage.from('jugadores').getPublicUrl(nombre)
      setForm(prev => ({ ...prev, foto_url: data.publicUrl }))
    }}
    className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 outline-none"
  />
  {form.foto_url && <img src={form.foto_url} className="mt-2 w-16 h-16 rounded-full object-cover" />}
</div>

          <div className="flex gap-3 mt-5">
            <button
              onClick={onCancelar}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={() => onGuardar(form)}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-semibold transition-colors"
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    )
  }

  export default function App() {
    const [jugadores, setJugadores] = useState([])
    const [esAdmin, setEsAdmin] = useState(false)
    const [cargando, setCargando] = useState(true)
    const [mostrarForm, setMostrarForm] = useState(false)
    const [jugadorEditando, setJugadorEditando] = useState(null)
    const [filtroPosicion, setFiltroPosicion] = useState('Todos')
    const [filtroOrden, setFiltroOrden] = useState('nombre')
    const [filtroTorneo, setFiltroTorneo] = useState('Todos')
    const [filtroPuntajeMin, setFiltroPuntajeMin] = useState(0)
const [jugadorViendo, setJugadorViendo] = useState(null)
const [filtroPuntajeMax, setFiltroPuntajeMax] = useState(100)
  const [busqueda, setBusqueda] = useState('')
  const [torneos, setTorneos] = useState([])
  const [mostrarFormTorneo, setMostrarFormTorneo] = useState(false)
  const [nuevoTorneo, setNuevoTorneo] = useState('')
const [partidos, setPartidos] = useState([])
const [vistaActual, setVistaActual] = useState('jugadores')
const [mostrarFormPartido, setMostrarFormPartido] = useState(false)
const [nuevoPartido, setNuevoPartido] = useState({ fecha: '', rival: '', lugar: '' })
const [partidoActivo, setPartidoActivo] = useState(null)
const [convocados, setConvocados] = useState([])
const [todasConvocatorias, setTodasConvocatorias] = useState([])
const [filtroSinPartido, setFiltroSinPartido] = useState(false)

    const cargarTorneos = async () => {
    const { data } = await supabase.from('torneos').select('*')
    setTorneos(data || [])
  }
const cargarJugadores = async () => {
    const { data } = await supabase.from('jugadores').select('*, torneos(nombre)')
    setJugadores(data || [])
    setCargando(false)
  }
const cargarPartidos = async () => {
    const { data } = await supabase.from('partidos').select('*').order('fecha', { ascending: false })
    setPartidos(data || [])
  }
const cargarConvocados = async (partidoId) => {
    const { data } = await supabase.from('convocatorias').select('jugador_id').eq('partido_id', partidoId)
    setConvocados(data ? data.map(c => c.jugador_id) : [])
  }

const cargarTodasConvocatorias = async () => {
    const { data } = await supabase.from('convocatorias').select('jugador_id, partido_id, partidos(rival, fecha)')
    setTodasConvocatorias(data || [])
  }

useEffect(() => { cargarJugadores(); cargarTorneos(); cargarPartidos(); cargarTodasConvocatorias() }, [])

    const guardarJugador = async (form) => {
      if (jugadorEditando) {
        const datos = { ...form, torneo_id: form.torneo_id || null }
  await supabase.from('jugadores').update(datos).eq('id', jugadorEditando.id)
        } else {
        if (!form.cedula) return alert('La cédula es obligatoria')
        const { data: existe } = await supabase
          .from('jugadores')
          .select('id')
          .eq('cedula', form.cedula)
          .maybeSingle()
        if (existe) return alert('Ya existe un jugador con esa cédula')
        const { torneos, ...datosLimpios } = form
datosLimpios.torneo_id = datosLimpios.torneo_id || null
const { error } = await supabase.from('jugadores').insert([datosLimpios])
if (error) return alert('Error: ' + error.message)
      }
      setMostrarForm(false)
      setJugadorEditando(null)
      cargarJugadores()
    }

    const eliminarJugador = async (id) => {
      if (confirm('¿Eliminar este jugador?')) {
        await supabase.from('jugadores').delete().eq('id', id)
        cargarJugadores()
      }
    }

   const loginAdmin = (clave) => {
  if (clave === 'TeamoGabi08') {
    setEsAdmin(true)
  } else {
    alert('Contraseña incorrecta')
  }
}

const logoutAdmin = () => {
  setEsAdmin(false)
}
  const crearTorneo = async () => {
    if (!nuevoTorneo.trim()) return alert('Escribe el nombre del torneo')
    const { error } = await supabase.from('torneos').insert([{ nombre: nuevoTorneo.trim() }])
    if (error) return alert('Ya existe un torneo con ese nombre')
    setNuevoTorneo('')
    setMostrarFormTorneo(false)
    cargarTorneos()
  }
const crearPartido = async () => {
    if (!nuevoPartido.rival.trim() || !nuevoPartido.fecha) return alert('Fecha y rival son obligatorios')
    const { error } = await supabase.from('partidos').insert([nuevoPartido])
    if (error) return alert('Error creando partido: ' + error.message)
    setNuevoPartido({ fecha: '', rival: '', lugar: '' })
    setMostrarFormPartido(false)
    cargarPartidos()
  }
const toggleConvocado = async (jugadorId) => {
    if (!partidoActivo) return
    if (convocados.includes(jugadorId)) {
      await supabase.from('convocatorias').delete().eq('partido_id', partidoActivo.id).eq('jugador_id', jugadorId)
      setConvocados(prev => prev.filter(id => id !== jugadorId))
    } else {
      await supabase.from('convocatorias').insert([{ partido_id: partidoActivo.id, jugador_id: jugadorId }])
      setConvocados(prev => [...prev, jugadorId])
    }
    await cargarTodasConvocatorias()
  }

    const abrirEditar = (jugador) => {
      setJugadorEditando(jugador)
      setMostrarForm(true)
    }

  const torneosDisponibles = torneos

  const jugadoresFiltrados = jugadores
      .filter(j => filtroPosicion === 'Todos' || j.posicion_principal === filtroPosicion)
      .filter(j => {
  if (filtroTorneo === 'Todos') return true
  if (filtroTorneo === 'libre') return !j.torneo_id
  return j.torneo_id === filtroTorneo
})

.filter(j => j.puntaje >= filtroPuntajeMin && j.puntaje <= filtroPuntajeMax)
   .filter(j => {
    if (!busqueda) return true
    const b = busqueda.toLowerCase()
    return j.nombre.toLowerCase().includes(b) || (j.cedula || '').includes(b)
  })
  .filter(j => {
    if (!filtroSinPartido) return true
    return !todasConvocatorias.some(c => c.jugador_id === j.id)
  })
      .sort((a, b) => {
        if (filtroOrden === 'puntaje') return b.puntaje - a.puntaje
        return a.nombre.localeCompare(b.nombre)
      })

    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-8">

          {/* Navegación */}
<div className="flex gap-2 mb-6">
  <button onClick={() => setVistaActual('jugadores')} className={`px-4 py-2 rounded-xl font-semibold transition-colors ${vistaActual === 'jugadores' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>⚽ Jugadores</button>
  <button onClick={() => setVistaActual('partidos')} className={`px-4 py-2 rounded-xl font-semibold transition-colors ${vistaActual === 'partidos' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>📅 Partidos</button>
</div>

{/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-3">
            <div>
              <h1 className="text-3xl font-black tracking-tight">⚽ Monza Bogotá</h1>
              <p className="text-gray-400 text-sm mt-1">{jugadores.length} jugadores registrados</p>
            </div>
                      <input
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o cédula..."
              className="bg-gray-800 text-white border border-gray-700 rounded-full px-4 py-2 text-sm outline-none focus:border-blue-500 w-full sm:w-64"
            />

<div className="flex flex-wrap gap-2">
{esAdmin ? (
  <>
    <button
      onClick={() => setMostrarFormTorneo(true)}
      className="bg-purple-700 hover:bg-purple-600 text-white px-4 py-2 rounded-xl font-semibold transition-colors"
    >
      + Torneo
    </button>
    <button
      onClick={logoutAdmin}
      className="bg-red-700 hover:bg-red-600 text-white px-4 py-2 rounded-xl font-semibold transition-colors"
    >
      🔓 Salir
    </button>
  </>
) : (
  <button
    onClick={() => {
      const clave = prompt('Contraseña de administrador:')
      if (clave) loginAdmin(clave)
    }}
    className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-xl font-semibold transition-colors"
  >
    🔒 Admin
  </button>
)}

          {esAdmin && <button
  onClick={() => { setJugadorEditando(null); setMostrarForm(true) }}
  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl font-semibold transition-colors"
>
  + Agregar Jugador
</button>}
          </div>
          </div>
        </div>

          {/* Filtros */}
          {/* Filtros */}
          <div className="flex items-center gap-3 mb-4">
  <span className="text-gray-400 text-sm">Puntaje:</span>
  <input
    type="number"
    min="0"
    max="100"
    value={filtroPuntajeMin}
    onChange={e => setFiltroPuntajeMin(Number(e.target.value))}
   className="w-16 bg-gray-800 text-white border border-gray-700 rounded-lg px-2 py-1 text-sm outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
    placeholder="Min"
  />
  <span className="text-gray-500 text-sm">—</span>
  <input
    type="number"
    min="0"
    max="100"
    value={filtroPuntajeMax}
    onChange={e => setFiltroPuntajeMax(Number(e.target.value))}
   className="w-16 bg-gray-800 text-white border border-gray-700 rounded-lg px-2 py-1 text-sm outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
    placeholder="Max"
  />
   <button
    onClick={() => { setFiltroPuntajeMin(0); setFiltroPuntajeMax(100) }}
    className="text-gray-500 text-xs hover:text-white transition-colors"
  >
    Resetear
  </button>
  <button
    onClick={() => setFiltroSinPartido(prev => !prev)}
    className={`text-xs px-3 py-1 rounded-full border transition-colors ${filtroSinPartido ? 'bg-orange-600 border-orange-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'}`}
  >
    Sin partido
  </button>
</div>
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="flex flex-wrap gap-2">
              {['Todos', ...POSICIONES].map(pos => (
                <button
                  key={pos}
                  onClick={() => setFiltroPosicion(pos)}
                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                    filtroPosicion === pos
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
            <select
              value={filtroOrden}
              onChange={e => setFiltroOrden(e.target.value)}
              className="bg-gray-800 text-gray-300 border border-gray-700 rounded-full px-3 py-1.5 text-sm outline-none ml-auto"
            >
              <option value="nombre">Ordenar: Nombre</option>
              <option value="puntaje">Ordenar: Puntaje</option>
          </select>
          </div>

        {torneosDisponibles.length > 0 && (
    <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-gray-500 text-sm self-center">Torneo:</span>
        {[{ id: 'Todos', nombre: 'Todos' }, { id: 'libre', nombre: 'Agente libre' }, ...torneosDisponibles].map(t => (
    <button
      key={t.id}
      onClick={() => setFiltroTorneo(t.id)}
      className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
        filtroTorneo === t.id
          ? 'bg-purple-600 border-purple-500 text-white'
          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
      }`}
    >
      {t.nombre}.
              
    </button>
  ))}
            </div>
          )}

          

                <div className="mt-6" />
{vistaActual === 'jugadores' && (
  <div>
          {cargando ? (
            <p className="text-gray-400 text-center py-20">Cargando...</p>
          ) : jugadoresFiltrados.length === 0 ? (
            <p className="text-gray-500 text-center py-20">No hay jugadores. ¡Agrega el primero!</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {jugadoresFiltrados.map(j => (
<TarjetaJugador
  key={j.id}
  jugador={j}
  onEditar={abrirEditar}
  onEliminar={eliminarJugador}
  esAdmin={esAdmin}
  onVer={setJugadorViendo}
  convocatorias={todasConvocatorias}
/>
              ))}
            </div>
          )}
  </div>
)}

        {vistaActual === 'partidos' && (
  <div>
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-bold text-white">📅 Partidos</h2>
      {esAdmin && <button onClick={() => setMostrarFormPartido(true)} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl font-semibold transition-colors">+ Partido</button>}
    </div>
    {partidos.length === 0 ? (
      <p className="text-gray-500 text-center py-20">No hay partidos. ¡Crea el primero!</p>
    ) : (
      <div className="flex flex-col gap-4">
        {partidos.map(p => (
          <div key={p.id} className="bg-gray-800 rounded-2xl p-4 border border-gray-700">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-white font-bold text-lg">vs {p.rival}</p>
                <p className="text-gray-400 text-sm">{new Date(p.fecha + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                {p.lugar && <p className="text-gray-500 text-sm">📍 {p.lugar}</p>}
              </div>
             <div className="flex gap-2">
  <button onClick={() => { setPartidoActivo(p); cargarConvocados(p.id) }} className="bg-blue-700 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm transition-colors">Ver convocatoria</button>
  {esAdmin && <button onClick={async () => { if(confirm('¿Eliminar este partido?')) { await supabase.from('partidos').delete().eq('id', p.id); cargarPartidos() } }} className="bg-red-800 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm transition-colors">Eliminar</button>}
</div>
            </div>
          </div>
        ))}
      </div>
    )}
    {partidoActivo && (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-gray-700 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-white text-xl font-bold">Convocatoria — vs {partidoActivo.rival}</h2>
            <button onClick={() => setPartidoActivo(null)} className="text-gray-400 hover:text-white text-2xl">✕</button>
          </div>
          <p className="text-gray-400 text-sm mb-4">{esAdmin ? 'Toca un jugador para agregarlo o quitarlo' : 'Jugadores convocados'}</p>
          <div className="flex flex-col gap-2">
            {jugadores.map(j => {
              const estaConvocado = convocados.includes(j.id)
              return (
                <div key={j.id} onClick={() => esAdmin && toggleConvocado(j.id)} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${estaConvocado ? 'bg-green-900 border-green-600' : 'bg-gray-900 border-gray-700'} ${esAdmin ? 'cursor-pointer hover:border-green-500' : ''}`}>
                  <div>
                    <p className="text-white font-semibold">{j.nombre}</p>
                    <p className="text-gray-400 text-xs">{j.posicion_principal}</p>
                  </div>
                  <span className={`text-sm font-bold ${estaConvocado ? 'text-green-400' : 'text-gray-600'}`}>{estaConvocado ? '✓ Convocado' : '—'}</span>
                </div>
              )
            })}
          </div>
          <p className="text-gray-500 text-sm mt-4 text-center">{convocados.length} jugadores convocados</p>
        </div>
      </div>
    )}
    {mostrarFormPartido && (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-gray-700">
          <h2 className="text-white text-xl font-bold mb-4">Nuevo Partido</h2>
          <div className="flex flex-col gap-3">
            <input type="date" value={nuevoPartido.fecha} onChange={e => setNuevoPartido(prev => ({ ...prev, fecha: e.target.value }))} className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none" />
            <input placeholder="Rival" value={nuevoPartido.rival} onChange={e => setNuevoPartido(prev => ({ ...prev, rival: e.target.value }))} className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none" />
            <input placeholder="Lugar (opcional)" value={nuevoPartido.lugar} onChange={e => setNuevoPartido(prev => ({ ...prev, lugar: e.target.value }))} className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-blue-500 outline-none" />
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => setMostrarFormPartido(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition-colors">Cancelar</button>
            <button onClick={crearPartido} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-semibold transition-colors">Crear</button>
          </div>
        </div>
      </div>
    )}
  </div>
)}

{mostrarFormTorneo && (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-gray-700">
        <h2 className="text-white text-xl font-bold mb-4">Nuevo Torneo</h2>
        <input
          value={nuevoTorneo}
          onChange={e => setNuevoTorneo(e.target.value)}
          className="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-purple-500 outline-none mb-4"
          placeholder="Nombre del torneo"
        />
        <div className="flex gap-3">
          <button onClick={() => setMostrarFormTorneo(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition-colors">Cancelar</button>
          <button onClick={crearTorneo} className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-2 rounded-lg font-semibold transition-colors">Crear</button>
        </div>
      </div>
    </div>
  )}

        {jugadorViendo && (
  <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={() => setJugadorViendo(null)}>
    <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-white text-2xl font-bold">{jugadorViendo.nombre}</h2>
        <button onClick={() => setJugadorViendo(null)} className="text-gray-400 hover:text-white text-2xl">✕</button>
      </div>
      <div className="flex justify-center mb-6">
        <div className="w-32 h-32 rounded-full bg-gray-600 flex items-center justify-center text-5xl font-bold text-white overflow-hidden">
          {jugadorViendo.foto_url
            ? <img src={jugadorViendo.foto_url} className="w-full h-full object-cover" />
            : jugadorViendo.nombre.charAt(0).toUpperCase()
          }
        </div>
      </div>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-gray-400">Posición</span><span className="text-white">{jugadorViendo.posicion_principal}</span></div>
{esAdmin && <div className="flex justify-between"><span className="text-gray-400">Puntaje</span><span className="text-white font-bold">{jugadorViendo.puntaje}/100</span></div>}
        <div className="flex justify-between"><span className="text-gray-400">Cédula</span><span className="text-white">{jugadorViendo.cedula}</span></div>
        <div className="flex justify-between"><span className="text-gray-400">Torneo</span><span className="text-white">{jugadorViendo.torneos?.nombre || 'Agente libre'}</span></div>
        {jugadorViendo.posiciones_secundarias && <div className="flex justify-between"><span className="text-gray-400">Pos. secundarias</span><span className="text-white">{jugadorViendo.posiciones_secundarias}</span></div>}
       {jugadorViendo.habilidades && <div className="flex justify-between"><span className="text-gray-400">Habilidades</span><span className="text-white">{jugadorViendo.habilidades}</span></div>}
        {jugadorViendo.debilidades && <div className="flex justify-between"><span className="text-gray-400">Debilidades</span><span className="text-white">{jugadorViendo.debilidades}</span></div>}
      </div>
    </div>
  </div>
)}

{mostrarForm && (
  <FormularioJugador
    inicial={jugadorEditando}
    onGuardar={guardarJugador}
    onCancelar={() => { setMostrarForm(false); setJugadorEditando(null) }}
    torneos={torneos}
  />
)}
      </div>
    )
  }
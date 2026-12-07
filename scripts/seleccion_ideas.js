// scripts/seleccion_ideas.js
const DIA = 24 * 3600 * 1000;

function validas(meta) {
  return meta.filter((m) => m.estado !== "descartada");
}

function diasDesde(fechaISO, hoy) {
  return (hoy - Date.parse(fechaISO)) / DIA;
}

function temasEnEnfriamiento(meta, hoy, dias = 14) {
  return new Set(validas(meta).filter((m) => m.tema_clave && diasDesde(m.fecha, hoy) < dias).map((m) => m.tema_clave));
}

function pasajesEnEnfriamiento(meta, hoy, dias) {
  return new Set(validas(meta).filter((m) => m.pasaje && diasDesde(m.fecha, hoy) < dias).map((m) => m.pasaje));
}

// Más tiempo sin usarse primero; si nunca se usó cuenta como el más antiguo; empate -> orden de la lista.
// Peso opcional por sub-nicho (cfg.sub_nichos[].peso, por defecto 1): se ordena por
// "deuda" = días sin usarse × peso, así un peso mayor hace que ese sub-nicho vuelva
// a tocar antes (sale más seguido). Sin pesos, todos valen 1 y el orden es el de antes.
function ordenSubNichos(subNichos, meta, hoy = Date.now()) {
  const ultimo = {};
  validas(meta).forEach((m) => {
    if (m.sub_nicho) ultimo[m.sub_nicho] = Math.max(ultimo[m.sub_nicho] || 0, Date.parse(m.fecha));
  });
  return subNichos
    .map((s, i) => {
      const peso = Number(s.peso) > 0 ? Number(s.peso) : 1;
      const t = ultimo[s.clave] || 0;
      return { s, i, t, deuda: t ? ((hoy - t) / DIA) * peso : Number.MAX_SAFE_INTEGER };
    })
    .sort((a, b) => b.deuda - a.deuda || a.t - b.t || a.i - b.i)
    .map((x) => x.s);
}

function elegirFormula(formulas, meta) {
  if (!formulas || !formulas.length) return null;
  const ultimo = {};
  validas(meta).forEach((m) => {
    if (m.formula) ultimo[m.formula] = Math.max(ultimo[m.formula] || 0, Date.parse(m.fecha));
  });
  return formulas
    .map((f, i) => ({ f, i, t: ultimo[f] || 0 }))
    .sort((a, b) => a.t - b.t || a.i - b.i)[0].f;
}

// Devuelve { idea, sub_nicho } o null (null = plan B si el canal lo tiene, o error si no).
// tituloUsado: opcional, función (titulo) => bool. Descarta ideas cuyo título ya se parece
// a uno publicado (similitud de palabras clave), aunque tengan otra clave de tema.
function elegirIdeaDelBanco({ banco, meta, subNichos, hoy = Date.now(), diasTema = 14, diasPasaje = 0, reciclar = false, tituloUsado = null }) {
  const usadasTodas = new Set(meta.map((m) => m.idea_id).filter(Boolean)); // incluye descartadas
  const descartadas = new Set(meta.filter((m) => m.estado === "descartada").map((m) => m.idea_id));
  const enfriando = temasEnEnfriamiento(meta, hoy, diasTema);
  const pasajesFrios = diasPasaje > 0 ? pasajesEnEnfriamiento(meta, hoy, diasPasaje) : new Set();
  // Condiciones que debe cumplir cualquier idea, nueva o reciclada.
  const habilitada = (i) =>
    (!i.requiere_verificacion || i.verificada === true) &&
    !descartadas.has(i.id) &&
    !enfriando.has(i.tema_clave) &&
    !(i.pasaje && pasajesFrios.has(i.pasaje));
  // El título solo descarta ideas NUEVAS: una reciclada se vuelve a titular con el LLM
  // (completarIdea), así que su título viejo no debe impedir reutilizarla.
  const tituloLibre = (i) => !(i.titulo && tituloUsado && tituloUsado(i.titulo));
  const ultimoUso = (id) =>
    Math.max(0, ...validas(meta).filter((m) => m.idea_id === id).map((m) => Date.parse(m.fecha)));

  const orden = ordenSubNichos(subNichos, meta, hoy);
  for (let idx = 0; idx < orden.length; idx++) {
    const sn = orden[idx];
    // Noticias no tiene banco: solo dispara plan B cuando de verdad le toca
    // (es la primera de la lista). Si está más abajo, se salta para no dejar
    // sin turno a los sub-nichos de menor peso (historia, gadgets...).
    if (sn.usa_noticias) {
      if (idx === 0) return null;
      continue;
    }
    const delSub = banco.filter((i) => i.sub_nicho === sn.clave && habilitada(i));
    const nuevas = delSub.filter((i) => !usadasTodas.has(i.id) && tituloLibre(i));
    if (nuevas.length) return { idea: nuevas[0], sub_nicho: sn };
    if (reciclar && delSub.length) {
      delSub.sort((a, b) => ultimoUso(a.id) - ultimoUso(b.id)); // la usada hace más tiempo
      // Una idea reciclada se vuelve a titular con el LLM para que el video no salga igual
      return { idea: { ...delSub[0], reciclada: true, titulo: null, gancho: null }, sub_nicho: sn };
    }
  }
  return null;
}

module.exports = { temasEnEnfriamiento, pasajesEnEnfriamiento, ordenSubNichos, elegirFormula, elegirIdeaDelBanco, diasDesde };

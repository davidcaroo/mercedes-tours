// ===== DATOS DEL NEGOCIO (editar aquí) =====
// precio y duracion en null = "por confirmar". Ej.: precio: 180000, duracion: "8 h".
const NEGOCIO = {
  whatsapp: "573059375352",
  destinos: {
    rosario:     { nombre: "Islas del Rosario", via: "En lancha desde el muelle", pin: [175, 600] },
    baru:        { nombre: "Barú",              via: "En lancha desde el muelle", pin: [298, 520] },
    palma:       { nombre: "Isla Palma",        via: "En lancha, archipiélago de San Bernardo", pin: [40, 726] },
    tierrabomba: { nombre: "Tierra Bomba",      via: "En lancha, a minutos de la ciudad", pin: [384, 246] },
    bahia:       { nombre: "Bahía de Cartagena", via: "En barco por la bahía", pin: [430, 270] },
    totumo:      { nombre: "Volcán del Totumo", via: "Por tierra, al norte de Cartagena", pin: [578, 30] },
    aviario:     { nombre: "Aviario Nacional",  via: "Por tierra, en Barú", pin: [452, 454] },
  },
  grupos: [["mar", "Islas y playas"], ["bahia", "En la bahía"], ["tierra", "Por tierra"]],
  tours: [
    { id: "rosario",   nombre: "Islas del Rosario",    destino: "rosario",     grupo: "mar", foto: "rosario" },
    { id: "cinco-islas",nombre: "Tour 5 islas",       destino: "rosario",     grupo: "mar", foto: null },
    { id: "tres-islas",nombre: "3 islas privadas",     destino: "rosario",     grupo: "mar", foto: "tres-islas", nota: "“Uno de los mejores tours que puedes hacer en Cartagena”" },
    { id: "ibiza",     nombre: "Ibiza Beach Club",     destino: "rosario",     grupo: "mar", foto: "ibiza" },
    { id: "buceo",     nombre: "Buceo profesional",    destino: "rosario",     grupo: "mar", foto: "buceo" },
    { id: "palma",     nombre: "Isla Palma",           destino: "palma",       grupo: "mar", foto: "isla-palma" },
    { id: "baru",      nombre: "Barú y Playa Blanca",  destino: "baru",        grupo: "mar", foto: "baru" },
    { id: "tranquila", nombre: "Playa Tranquila",      destino: "baru",        grupo: "mar", foto: null },
    { id: "tierrabomba",nombre: "Isla Tierra Bomba",   destino: "tierrabomba", grupo: "mar", foto: "tierra-bomba" },
    { id: "palmarito", nombre: "Palmarito Beach",      destino: "tierrabomba", grupo: "mar", foto: "palmarito" },
    { id: "noche",     nombre: "Noche Blanca en barco",destino: "bahia",       grupo: "bahia", foto: "noche-blanca" },
    { id: "bahia",     nombre: "Tour por la bahía y atardecer", destino: "bahia", grupo: "bahia", foto: null },
    { id: "totumo",    nombre: "Volcán del Totumo",    destino: "totumo",      grupo: "tierra", foto: "totumo" },
    { id: "aviario",   nombre: "Aviario Nacional",     destino: "aviario",     grupo: "tierra", foto: "aviario" },
  ].map((t) => ({ precio: null, duracion: null, ...t })),
};

const textoPrecio = (n) => "$" + String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const hoyBogota = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }); // AAAA-MM-DD
const fechaLarga = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });

function mensaje({ tour, fecha, personas }) {
  return [
    "Hola, Mercedes Tour Cartagena. Quiero información para este tour:",
    "",
    `*Tour:* ${tour.nombre}`,
    `*Fecha:* ${fecha ? fechaLarga(fecha) : "por definir"}`,
    `*Personas:* ${personas}`,
    "",
    "¿Me confirman precio, hora de salida y disponibilidad?",
  ].join("\n");
}
const enlaceWa = (texto) => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(texto)}`;

if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s);
  const form = $("#planificador");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const porId = Object.fromEntries(NEGOCIO.tours.map((t) => [t.id, t]));
  const numero = Object.fromEntries(Object.keys(NEGOCIO.destinos).map((d, i) => [d, i + 1]));

  // Enlaces sueltos de WhatsApp: saludo general
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = enlaceWa("Hola, Mercedes Tour Cartagena. Quiero información sobre sus tours.");
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Selector agrupado
  form.tour.innerHTML = NEGOCIO.grupos.map(([g, titulo]) =>
    `<optgroup label="${titulo}">${NEGOCIO.tours.filter((t) => t.grupo === g).map((t) => `<option value="${t.id}">${t.nombre}</option>`).join("")}</optgroup>`
  ).join("");
  form.fecha.min = hoyBogota();

  // Bandas de profundidad: cada costa se copia tres veces con trazos de grosor decreciente
  $(".bajos").innerHTML = ["b1", "b2", "b3"].map((b) =>
    [...document.querySelectorAll(".tierra path")].map((p) => `<path class="${b}" d="${p.getAttribute("d")}"/>`).join("")
  ).join("");

  // Pines de la carta
  $("#pines").innerHTML = Object.entries(NEGOCIO.destinos).map(([id, d]) => `
    <g class="pin" data-destino="${id}" tabindex="0" role="button" aria-label="${d.nombre}: ver ruta" transform="translate(${d.pin[0]} ${d.pin[1]})">
      <circle class="pin-aro" r="15"/><circle class="pin-fondo" r="11"/>
      <text y="4">${numero[id]}</text>
    </g>`).join("");

  // Catálogo
  $("#catalogo").innerHTML = NEGOCIO.grupos.map(([g, titulo]) => `
    <div class="grupo">
      <h3>${titulo}</h3>
      <ul>${NEGOCIO.tours.filter((t) => t.grupo === g).map((t) => {
        const d = NEGOCIO.destinos[t.destino];
        const datos = [t.duracion, t.precio && `desde ${textoPrecio(t.precio)} por persona`].filter(Boolean);
        return `<li class="tour" data-tour="${t.id}">
          ${t.foto ? `<img src="img/${t.foto}.webp" alt="" loading="lazy" width="320" height="400">` : `<span class="sin-foto" aria-hidden="true"><b>${numero[t.destino]}</b></span>`}
          <div class="tour-texto">
            <p class="tour-lugar"><span class="num" aria-hidden="true">${numero[t.destino]}</span><em>${d.nombre}.</em> ${d.via}</p>
            <h4>${t.nombre}</h4>
            ${t.nota ? `<p class="tour-nota">${t.nota}</p>` : ""}
            ${datos.length ? `<p class="tour-datos">${datos.join(", ")}</p>` : ""}
            <button type="button" class="btn btn-linea" data-elegir="${t.id}">Consultar este tour</button>
          </div>
        </li>`;
      }).join("")}</ul>
    </div>`).join("");

  // ----- Ruta animada -----
  const lancha = $("#lancha");
  let animacion;
  function trazar(destino) {
    cancelAnimationFrame(animacion);
    document.querySelectorAll("#rutas-mapa path").forEach((p) => p.classList.toggle("activa", p.dataset.ruta === destino));
    document.querySelectorAll(".pin").forEach((p) => p.classList.toggle("activo", p.dataset.destino === destino));
    const ruta = $(`#rutas-mapa [data-ruta="${destino}"]`);
    const largo = ruta.getTotalLength();
    const poner = (t) => {
      ruta.style.strokeDashoffset = largo * (1 - t);
      const a = ruta.getPointAtLength(largo * t), b = ruta.getPointAtLength(Math.min(largo, largo * t + 1));
      const angulo = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      lancha.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${angulo})`);
    };
    ruta.style.strokeDasharray = largo;
    if (quieto.matches) return poner(1);
    const inicio = performance.now(), dura = 700 + largo * 1.6;
    const paso = (ahora) => {
      const x = Math.min(1, (ahora - inicio) / dura);
      poner(1 - Math.pow(1 - x, 3)); // sale rápido, atraca despacio
      if (x < 1) animacion = requestAnimationFrame(paso);
    };
    animacion = requestAnimationFrame(paso);
  }

  function elegir(id) {
    const t = porId[id];
    form.tour.value = id;
    const d = NEGOCIO.destinos[t.destino];
    $("#ficha").innerHTML = `<span class="num" aria-hidden="true">${numero[t.destino]}</span> <em>${d.nombre}.</em> ${d.via}`;
    const cartela = $(".cartela"), foto = t.foto;
    cartela.hidden = !foto;
    $("#cartela-texto").textContent = t.nombre;
    if (foto && !$("#cartela-foto").src.endsWith(`/${foto}.webp`)) {
      cartela.classList.add("cambiando");
      setTimeout(() => { $("#cartela-foto").src = `img/${foto}.webp`; cartela.classList.remove("cambiando"); }, quieto.matches ? 0 : 200);
    }
    document.querySelectorAll(".tour").forEach((li) => li.classList.toggle("elegido", li.dataset.tour === id));
    trazar(t.destino);
  }

  form.tour.addEventListener("change", () => elegir(form.tour.value));
  const desdePin = (pin) => elegir(NEGOCIO.tours.find((t) => t.destino === pin.dataset.destino).id);
  $("#pines").addEventListener("click", (e) => { const p = e.target.closest(".pin"); if (p) desdePin(p); });
  $("#pines").addEventListener("keydown", (e) => {
    const p = e.target.closest(".pin");
    if (p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); desdePin(p); }
  });
  $("#catalogo").addEventListener("click", (e) => {
    const b = e.target.closest("[data-elegir]");
    if (!b) return;
    elegir(b.dataset.elegir);
    form.scrollIntoView({ behavior: quieto.matches ? "auto" : "smooth", block: "center" });
    form.fecha.focus({ preventScroll: true });
  });

  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-paso]");
    if (!b) return;
    form.personas.value = Math.min(40, Math.max(1, (+form.personas.value || 1) + +b.dataset.paso));
  });

  const errorFecha = (t) => {
    $("#error-fecha").textContent = t;
    form.fecha.setAttribute("aria-invalid", Boolean(t));
  };
  form.fecha.addEventListener("input", () => errorFecha(""));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fecha = form.fecha.value;
    if (fecha && fecha < hoyBogota()) {
      errorFecha("Esa fecha ya pasó. Elige hoy o un día próximo.");
      return form.fecha.focus();
    }
    const personas = Math.min(40, Math.max(1, Math.round(+form.personas.value) || 1));
    const url = enlaceWa(mensaje({ tour: porId[form.tour.value], fecha, personas }));
    if (!window.open(url, "_blank")) location.href = url;
  });

  // Oficina abierta ahora (hora de Cartagena). Lun-sáb 8:30-19:00, dom 9:00-18:00
  const ahora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Bogota" }));
  const min = ahora.getHours() * 60 + ahora.getMinutes();
  const [abre, cierra] = ahora.getDay() === 0 ? [540, 1080] : [510, 1140];
  const abierto = min >= abre && min < cierra;
  $("#abierto").textContent = abierto ? "Abierto ahora" : "Cerrado ahora";
  $("#abierto").classList.toggle("si", abierto);

  // El botón fijo de WhatsApp se aparta cuando el planificador está a la vista
  new IntersectionObserver(([e]) => document.body.classList.toggle("plan-visible", e.isIntersecting)).observe(form);

  elegir("rosario");
}

if (typeof module !== "undefined") module.exports = { mensaje, textoPrecio, enlaceWa, NEGOCIO };

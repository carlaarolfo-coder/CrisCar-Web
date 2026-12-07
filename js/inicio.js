(() => {
  // Promos: { fecha: "AAAA-MM-DD", titulo: "...", detalle: "..." }.
  const promos = [];
  // Eventos: { fecha: "AAAA-MM-DD", hora: "21:00", titulo: "...", detalle: "..." }.
  const eventos = [];

  const menu = document.querySelector("#menuNavegacion");
  menu.querySelector('a[href="#sobre-criscar"]').addEventListener("click", () => {
    window.bootstrap?.Collapse.getInstance(menu)?.hide();
  });

  const zonaHoraria = "America/Argentina/Cordoba";
  const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: zonaHoraria }).format(new Date());
  const fechaActual = new Date(hoy + "T00:00:00Z");
  const lunes = new Date(fechaActual);
  lunes.setUTCDate(fechaActual.getUTCDate() - ((fechaActual.getUTCDay() + 6) % 7));
  const sabado = new Date(lunes);
  sabado.setUTCDate(lunes.getUTCDate() + 5);
  const inicioSemana = lunes.toISOString().slice(0, 10);
  const finSemana = sabado.toISOString().slice(0, 10);
  const fechaLegible = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC"
  });

  function porFecha(a, b) {
    return a.fecha.localeCompare(b.fecha);
  }

  function renderizarAgenda(seccion, entradas) {
    if (!entradas.length) return;

    const lista = document.querySelector("#lista-" + seccion);
    const fragmento = document.createDocumentFragment();

    for (const entrada of entradas) {
      const elemento = document.createElement("li");
      const fecha = document.createElement("time");
      fecha.dateTime = entrada.fecha + (entrada.hora ? "T" + entrada.hora : "");
      fecha.textContent = fechaLegible.format(new Date(entrada.fecha + "T00:00:00Z"));
      if (entrada.hora) fecha.textContent += " · " + entrada.hora + " h";
      if (seccion === "promos" && entrada.fecha < hoy) fecha.textContent += " · Finalizada";

      const titulo = document.createElement("h3");
      titulo.textContent = entrada.titulo;
      const detalle = document.createElement("p");
      detalle.textContent = entrada.detalle;
      elemento.append(fecha, titulo, detalle);

      if (seccion === "eventos") {
        const reserva = document.createElement("a");
        reserva.className = "agenda-enlace";
        reserva.textContent = "Reservar por WhatsApp";
        reserva.setAttribute("aria-label", "Reservar por WhatsApp para " + entrada.titulo);
        const mensaje = "Hola, quiero reservar para " + entrada.titulo + " del " + fecha.textContent + ".";
        reserva.href = "https://wa.me/5493572526881?text=" + encodeURIComponent(mensaje);
        elemento.append(reserva);
      }

      fragmento.append(elemento);
    }

    lista.append(fragmento);
    lista.hidden = false;
    document.querySelector("#" + seccion + "-aviso").hidden = true;
    if (seccion === "eventos") document.querySelector("#consultar-eventos").hidden = true;
  }

  const promosDeLaSemana = promos
    .filter(({ fecha }) => fecha >= inicioSemana && fecha <= finSemana)
    .sort(porFecha);
  if (hoy <= finSemana) renderizarAgenda("promos", promosDeLaSemana);
  renderizarAgenda("eventos", eventos.filter(({ fecha }) => fecha >= hoy).sort(porFecha));
})();

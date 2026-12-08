// Catálogo: aplica XSLTProcessor si existe y, si el navegador lo bloqueó, replica catalogo.xsl exactamente
async function cargarCatalogo() {
  const destino = document.getElementById("catalogo");
  if (!destino) return;
  try {
    const [xmlTxt, xslTxt] = await Promise.all([
      fetch("datos.xml").then(r => { if (!r.ok) throw new Error("datos.xml"); return r.text(); }),
      fetch("catalogo.xsl").then(r => { if (!r.ok) throw new Error("catalogo.xsl"); return r.text(); })
    ]);
    const p = new DOMParser();
    const xml = p.parseFromString(xmlTxt, "application/xml");
    const xsl = p.parseFromString(xslTxt, "application/xml");

    if (typeof XSLTProcessor !== "undefined") {
      const proc = new XSLTProcessor();
      proc.importStylesheet(xsl);
      destino.replaceChildren(proc.transformToFragment(xml, document));
      return;
    }

    // Réplica exacta de catalogo.xsl para navegadores sin XSLTProcessor
    const plantas = [...xml.querySelectorAll("plantas > planta")].map(pl => ({
      categoria: pl.getAttribute("categoria") || "",
      nombre: pl.querySelector("nombre")?.textContent.trim() || "",
      descripcion: pl.querySelector("descripcion")?.textContent.trim() || "",
      luz: pl.querySelector("luz")?.textContent.trim() || "",
      riego: pl.querySelector("riego")?.textContent.trim() || "",
      precio: Number(pl.querySelector("precio")?.textContent.trim() || 0),
      stock: Number(pl.querySelector("stock")?.textContent.trim() || 0)
    }));

    const fmtPrecio = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    // 1. Tarjetas ordenadas alfabéticamente por nombre (<xsl:sort select="nombre"/>)
    const cardsDiv = document.createElement("div");
    cardsDiv.className = "cards";
    cardsDiv.setAttribute("role", "list");

    [...plantas]
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
      .forEach(pl => {
        const article = document.createElement("article");
        article.className = "card";
        article.setAttribute("role", "listitem");

        const spanTag = document.createElement("span");
        spanTag.className = "tag";
        spanTag.textContent = pl.categoria;

        const h3 = document.createElement("h3");
        h3.textContent = pl.nombre;

        const pDesc = document.createElement("p");
        pDesc.textContent = pl.descripcion;

        const pPrice = document.createElement("p");
        pPrice.className = "price";
        pPrice.textContent = `RD$ ${fmtPrecio.format(pl.precio)}`;

        article.append(spanTag, h3, pDesc, pPrice);
        cardsDiv.appendChild(article);
      });

    // 2. Título y tabla "Ficha de cuidados" en el orden original del XML
    const h2Tabla = document.createElement("h2");
    h2Tabla.id = "tabla-titulo";
    h2Tabla.textContent = "Ficha de cuidados";

    const tableWrap = document.createElement("div");
    tableWrap.className = "table-wrap";

    const table = document.createElement("table");
    table.setAttribute("aria-labelledby", "tabla-titulo");

    const caption = document.createElement("caption");
    caption.textContent = `Cuidados y disponibilidad de cada planta (${plantas.length} registros)`;

    const thead = document.createElement("thead");
    thead.innerHTML = `
      <tr>
        <th scope="col">Planta</th><th scope="col">Luz</th><th scope="col">Riego</th>
        <th scope="col">Precio (RD$)</th><th scope="col">Stock</th>
      </tr>
    `;

    const tbody = document.createElement("tbody");
    plantas.forEach(pl => {
      const tr = document.createElement("tr");

      const thNombre = document.createElement("th");
      thNombre.setAttribute("scope", "row");
      thNombre.textContent = pl.nombre;

      const tdLuz = document.createElement("td");
      tdLuz.textContent = pl.luz;

      const tdRiego = document.createElement("td");
      tdRiego.textContent = pl.riego;

      const tdPrecio = document.createElement("td");
      tdPrecio.textContent = fmtPrecio.format(pl.precio);

      const tdStock = document.createElement("td");
      if (pl.stock < 10) tdStock.className = "low";
      tdStock.textContent = pl.stock;

      tr.append(thNombre, tdLuz, tdRiego, tdPrecio, tdStock);
      tbody.appendChild(tr);
    });

    table.append(caption, thead, tbody);
    tableWrap.appendChild(table);
    destino.replaceChildren(cardsDiv, h2Tabla, tableWrap);
  } catch (e) {
    destino.innerHTML = '<p class="err">No se pudo cargar el catálogo (' + e.message +
      '). Si abre el archivo con doble clic, use un servidor local (por ejemplo: python -m http.server).</p>';
  }
}

// Formulario: validación nativa + mensajes propios
function iniciarFormulario() {
  const f = document.getElementById("form-contacto");
  if (!f) return;
  const msgs = {
    nombre: "Escriba su nombre (mínimo 3 letras).",
    correo: "Escriba un correo válido, por ejemplo nombre@dominio.com.",
    telefono: "Use el formato 809-555-1234.",
    asunto: "Elija un asunto.",
    mensaje: "El mensaje debe tener al menos 10 caracteres."
  };
  const revisar = campo => {
    const e = document.getElementById("e-" + campo.id);
    const ok = campo.checkValidity();
    campo.classList.toggle("invalid", !ok);
    campo.setAttribute("aria-invalid", String(!ok));
    e.textContent = ok ? "" : msgs[campo.id];
    return ok;
  };
  f.querySelectorAll("input,select,textarea").forEach(c => c.addEventListener("blur", () => revisar(c)));
  f.addEventListener("submit", ev => {
    ev.preventDefault();
    const campos = [...f.querySelectorAll("input,select,textarea")];
    const valido = campos.map(revisar).every(Boolean);
    if (!valido) { campos.find(c => !c.checkValidity()).focus(); return; }
    f.hidden = true;
    document.getElementById("exito").hidden = false;
  });
}
document.addEventListener("DOMContentLoaded", () => { cargarCatalogo(); iniciarFormulario(); });
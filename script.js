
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

    
    const nodos = [...xml.documentElement.children];
    if (!nodos.length) {
      destino.innerHTML = "<p>No hay elementos disponibles en el catálogo.</p>";
      return;
    }

    const grid = document.createElement("div");
    grid.className = "catalogo-grid";

    nodos.forEach(item => {
      const card = document.createElement("article");
      card.className = "card planta-card";

      [...item.children].forEach((campo, idx) => {
        const valor = campo.textContent.trim();
        if (!valor) return;
        if (idx === 0) {
          const h3 = document.createElement("h3");
          h3.textContent = valor;
          card.appendChild(h3);
        } else {
          const pCampo = document.createElement("p");
          pCampo.className = "campo-" + campo.tagName.toLowerCase();
          pCampo.innerHTML = `<strong>${campo.tagName}:</strong> ${valor}`;
          card.appendChild(pCampo);
        }
      });

      grid.appendChild(card);
    });

    destino.replaceChildren(grid);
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

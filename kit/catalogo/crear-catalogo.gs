/**
 * Marcos GX · Catálogo editable con Google Forms + Google Sheets
 *
 * Crea, en la cuenta de Google del cliente:
 * - Una hoja "Catálogo · <negocio>" con la pestaña "Catálogo" que lee su sitio web.
 * - Un formulario "Agregar producto" para subir productos desde el celular.
 * Cada respuesta del formulario se copia a la pestaña "Catálogo" y sus fotos se vuelven públicas
 * para que se puedan ver en el sitio.
 *
 * Cómo usarlo (una vez por cliente, con la cuenta de Google del cliente):
 * 1. Entra a https://script.google.com, crea un "Proyecto nuevo" y pega todo este archivo.
 * 2. Cambia NEGOCIO abajo y guarda.
 * 3. Elige la función "crearCatalogo" y dale "Ejecutar". Acepta los permisos.
 * 4. Sigue los pasos que aparecen en el "Registro de ejecución" (los mismos de kit/catalogo/README.md).
 */

const NEGOCIO = "Nombre del negocio";

// Columnas de la pestaña "Catálogo". El sitio las lee por nombre, así que no las cambies.
const COLUMNAS = ["Nombre", "Precio", "Categoría", "Descripción", "Tallas", "Estilos", "Fotos", "Disponible", "Mostrar"];

// Títulos de las preguntas del formulario.
const Q = {
  clave: "Clave de tu tienda",
  nombre: "Nombre del producto",
  precio: "Precio (solo el número, en pesos)",
  categoria: "Categoría",
  descripcion: "Descripción",
  tallas: "Tallas (separadas por comas)",
  estilos: "Colores o estilos (separados por comas)",
  disponible: "¿Está disponible?",
  fotos: "Fotos",
};

function crearCatalogo() {
  const hoja = SpreadsheetApp.create(`Catálogo · ${NEGOCIO}`);
  const catalogo = hoja.getSheets()[0].setName("Catálogo");
  catalogo.appendRow(COLUMNAS);
  catalogo.setFrozenRows(1);
  catalogo.getRange(1, 1, 1, COLUMNAS.length).setFontWeight("bold").setBackground("#efede7");
  catalogo.getRange("I2:I").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["Sí", "No"]).build());
  catalogo.getRange("H2:H").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["Sí", "Agotado"]).build());

  const clave = String(Math.floor(100000 + Math.random() * 900000));
  const form = FormApp.create(`Agregar producto · ${NEGOCIO}`);
  form.setDescription("Llena este formulario para agregar un producto a tu sitio web. Aparece en tu página en unos minutos.\n\nPara cambiar un precio, marcar algo como agotado u ocultarlo, edita la pestaña \"Catálogo\" de tu hoja.");
  form.setConfirmationMessage("¡Listo! Tu producto aparecerá en tu sitio en unos minutos.");
  form.setAllowResponseEdits(false);

  form.addTextItem().setTitle(Q.clave).setHelpText("La clave de 6 números que te dio Marcos GX.").setRequired(true);
  form.addTextItem().setTitle(Q.nombre).setRequired(true);
  form.addTextItem().setTitle(Q.precio).setRequired(true).setValidation(
    FormApp.createTextValidation().setHelpText("Escribe solo números, por ejemplo 350").requireNumber().build()
  );
  form.addTextItem().setTitle(Q.categoria).setHelpText("Por ejemplo: Cumpleaños, Navidad, Bebé niña");
  form.addParagraphTextItem().setTitle(Q.descripcion);
  form.addTextItem().setTitle(Q.tallas).setHelpText("Por ejemplo: 0-3 meses, 3-6 meses, 6-12 meses. Déjalo vacío si no aplica.");
  form.addTextItem().setTitle(Q.estilos).setHelpText("Por ejemplo: Rosa, Azul, Blanco. Déjalo vacío si no aplica.");
  form.addMultipleChoiceItem().setTitle(Q.disponible).setChoiceValues(["Sí", "Agotado"]).setRequired(true);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, hoja.getId());

  const props = PropertiesService.getScriptProperties();
  props.setProperty("HOJA_ID", hoja.getId());
  props.setProperty("CLAVE", clave);
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("alAgregarProducto").forForm(form).onFormSubmit().create();

  Logger.log("1) Abre el formulario y agrega una pregunta tipo \"Subir archivo\" llamada exactamente: Fotos (hasta 5 imágenes). Google no deja crearla automáticamente.");
  Logger.log("   Editar formulario: " + form.getEditUrl());
  Logger.log("2) En la hoja: Archivo > Compartir > Publicar en la Web > pestaña \"Catálogo\" > Valores separados por comas (.csv) > Publicar. Copia ese link para el sitio.");
  Logger.log("   Hoja: " + hoja.getUrl());
  Logger.log("3) Link para que el cliente agregue productos (guárdalo en su celular): " + form.getPublishedUrl());
  Logger.log("4) Clave de la tienda (dásela al cliente): " + clave);
}

function alAgregarProducto(e) {
  const r = {};
  let fotos = [];
  e.response.getItemResponses().forEach((ir) => {
    const item = ir.getItem();
    if (item.getType() === FormApp.ItemType.FILE_UPLOAD) fotos = fotos.concat(ir.getResponse() || []);
    else r[item.getTitle()] = ir.getResponse();
  });

  const props = PropertiesService.getScriptProperties();
  if (String(r[Q.clave] || "").trim() !== props.getProperty("CLAVE")) return; // sin la clave correcta no se publica nada

  // Las fotos que se suben al formulario son privadas: se comparten "con cualquiera con el enlace" para que el sitio las muestre.
  const links = fotos.map((id) => {
    try { DriveApp.getFileById(id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) {}
    return "https://drive.google.com/thumbnail?id=" + id + "&sz=w1200";
  });

  const catalogo = SpreadsheetApp.openById(props.getProperty("HOJA_ID")).getSheetByName("Catálogo");
  catalogo.appendRow([
    r[Q.nombre] || "",
    Number(String(r[Q.precio] || "").replace(/[^0-9.]/g, "")) || "",
    r[Q.categoria] || "",
    r[Q.descripcion] || "",
    r[Q.tallas] || "",
    r[Q.estilos] || "",
    links.join(" "),
    r[Q.disponible] || "Sí",
    "Sí",
  ]);
}

# Catálogo editable · Marcos GX

El cliente agrega y cambia sus productos sin depender de Marcos GX:

- **Agregar un producto:** llena el formulario "Agregar producto" desde su celular (nombre, precio, categoría, descripción, tallas, colores o estilos y fotos).
- **Cambiar o quitar uno:** edita la pestaña **Catálogo** de su hoja de Google. Cambia el precio, pone "Agotado" en *Disponible* o "No" en *Mostrar* para ocultarlo.
- **Su sitio** lee esa pestaña y muestra los cambios solos. Google tarda unos 5 minutos en publicar cada cambio.

Ejemplo funcionando: https://marcosgzzx.github.io/MarcosGX/kit/catalogo/ejemplo.html

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `crear-catalogo.gs` | Script de Google que crea la hoja y el formulario en la cuenta del cliente |
| `catalogo.js` | Lee la hoja publicada y muestra los productos en el sitio |
| `catalogo.css` | Diseño del catálogo (cambia los colores al inicio del archivo) |
| `ejemplo.html`, `ejemplo.csv` | Ejemplo con productos de prueba |
| `plantilla-catalogo.xlsx` | Excel para que el cliente llene su catálogo, con instrucciones. Se sube a Google Drive, se abre con Hojas de cálculo y se publica igual que en el paso 3 |

## Configurarlo para un cliente (una vez, unos 10 minutos)

Hazlo con la cuenta de Google del cliente, para que la hoja, el formulario y las fotos queden a su nombre.

1. **Crear la hoja y el formulario**
   1. Entra a https://script.google.com, crea un **Proyecto nuevo** y pega todo `crear-catalogo.gs`.
   2. Cambia `NEGOCIO` por el nombre del negocio y guarda.
   3. Elige `crearCatalogo` y dale **Ejecutar**. Acepta los permisos.
   4. En el **Registro de ejecución** salen los links y la clave de la tienda.
2. **Agregar la pregunta de fotos.** Google no deja crearla por script:
   1. Abre el link "Editar formulario" y agrega una pregunta tipo **Subir archivo**.
   2. Ponle de título exactamente **Fotos**, permite solo **Imágenes** y hasta **5 archivos**.
3. **Publicar el catálogo**
   1. Abre la hoja y ve a **Archivo → Compartir → Publicar en la Web**.
   2. Elige la pestaña **Catálogo** y el formato **Valores separados por comas (.csv)**, y dale **Publicar**.
   3. Copia el link.
4. **Conectar el sitio**
   1. Copia `catalogo.js` y `catalogo.css` al sitio del cliente.
   2. Pon esto donde va el catálogo, con el link del paso 3 y el WhatsApp del cliente:
      ```html
      <link rel="stylesheet" href="catalogo.css">
      <div class="catalogo" data-csv="LINK_DEL_PASO_3" data-whatsapp="5281XXXXXXXX"></div>
      <script src="catalogo.js"></script>
      ```
5. **Entregar al cliente**
   1. Dale el link del formulario (que lo guarde en la pantalla de inicio de su celular), la **clave de 6 números** y el link de su hoja.
   2. Enséñale a agregar un producto de prueba y a editar la pestaña Catálogo.

## Cómo funciona

- **La clave:** el formulario pide la clave de la tienda. Si alguien consigue el link pero no tiene la clave, su producto no se publica.
- **Las fotos:** las que se suben al formulario quedan en el Drive del cliente. El script las comparte como "cualquier persona con el enlace puede ver" para que el sitio las muestre.
- **Lo que se publica:** solo la pestaña Catálogo. La de respuestas del formulario, donde está la clave, nunca se publica.
- **Fotos de otro lado:** en la columna *Fotos* también se pueden pegar links de imágenes (https) o de Google Drive, separados por espacios.
- **Sin productos todavía:** el sitio muestra "Pronto agregaremos productos".

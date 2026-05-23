# De a Caballo · Tienda landing + dashboard oculto

## Archivos incluidos

- `index.html`: landing pública de la tienda.
- `dashboard.html`: panel para cargar productos y configuración.
- `styles.css`: estilos generales.
- `app.js`: lógica de la tienda pública.
- `admin.js`: lógica del dashboard.

## Cómo entrar al dashboard oculto

En la tienda pública (`index.html`), hacé clic 5 veces seguidas sobre el logo de la esquina superior izquierda.  
Se abre `dashboard.html`.

## Cómo configurar WhatsApp

Entrá al dashboard y cargá el número en formato internacional, sin espacios ni signos.

Ejemplo para Argentina:

`5492241558586`

Cuando alguien toca "Comprar por WhatsApp", se abre un mensaje con el producto y el precio.

## Importante

Esta versión está hecha solo con HTML, CSS y JavaScript.  
Los productos se guardan en `localStorage`, es decir, en el navegador donde se cargan.

Para que los productos cargados desde el dashboard se actualicen para todos los visitantes de una web pública, hace falta conectar una base de datos o backend, por ejemplo:

- Firebase
- Supabase
- Google Sheets API
- un panel propio con PHP/Node
- una API en servidor

Esta versión sirve como maqueta funcional, demo, tienda local o base para conectar después.


## Instagram integrado

La tienda ya trae cargado este enlace:

`https://www.instagram.com/tiendadeacaballo`

También podés modificarlo desde el dashboard.

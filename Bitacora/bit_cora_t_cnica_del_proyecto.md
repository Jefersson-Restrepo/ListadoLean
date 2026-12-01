# Bitácora Técnica — Gestión de Tarjetas Multi-Sede (Node.js + OneDrive)

**Proyecto:** `ListadoLean` (`gestion-tarjetas-multisede`)  
**Fecha de registro:** 1 de diciembre de 2026  
**Objetivo:** Diagnosticar el error al registrar tarjetas por sede, habilitar el entorno de ejecución local con Node.js y conectar el almacenamiento directamente con un libro de Excel en OneDrive Empresarial/SharePoint mediante Microsoft Graph API (sin base de datos física).

---

## 1. Diagnóstico Inicial de Arquitectura

Al revisar el proyecto (`ListadoLean.zip`), se identificó que la solución ya cuenta con una arquitectura cliente-servidor diseñada para trabajar sin base de datos tradicional:

* **Frontend (`*.html`, `js/main.js`, `js/storage.js`, `js/ui.js`, `js/export.js`):**
  * Captura los registros por sede (`Torre del puerto`, `Buena Vista`, `Centum`, etc.) y muestra el consolidado en `index.html`.
  * Consume una API REST interna en `/api/registros` (`GET`, `POST`, `PATCH`, `DELETE`).
  * Incluye exportación local a Excel/CSV mediante `SheetJS` (`js/export.js`).
* **Backend (`server.js` + `.env`):**
  * Servidor en **Node.js + Express** que sirve los archivos estáticos y actúa como puente seguro hacia **Microsoft Graph API**.
  * Lee, inserta, actualiza estados y elimina filas directamente sobre **Tablas de Excel** (`Tabla_TorreDelPuerto`, `Tabla_Centum`, etc.) dentro de un libro `.xlsx` alojado en OneDrive/SharePoint.
  * No requiere PHP ni sockets TCP manuales, ya que la comunicación REST con Microsoft Graph se realiza por HTTPS.

---

## 2. Incidencias Detectadas y Soluciones Aplicadas

### Incidencia 1: Error `Failed to execute 'json' on 'Response': Unexpected end of JSON input`
* **Causa:** La aplicación se estaba abriendo mediante Live Server en `http://127.0.0.1:5500/torre-del-puerto.html`. Al enviar el formulario, `js/storage.js` hacía peticiones `fetch('/api/registros')` hacia el puerto `5500`, el cual no tenía el backend Express activo y devolvía una respuesta vacía sin JSON.
* **Solución:**
  * Detener el uso de Live Server (`5500`) para las pruebas con API.
  * Levantar el servidor Node.js (`server.js`) en el puerto `3000` y acceder exclusivamente desde `http://localhost:3000/...`.

### Incidencia 2: `node : El término 'node' no se reconoce...` en PowerShell
* **Causa:** Node.js no estaba instalado en el equipo o no figuraba en la variable de entorno `PATH` de Windows.
* **Solución:**
  * Descarga e instalación de **Node.js (versión 18+ / LTS)** desde el sitio oficial (`https://nodejs.org/es/download`).
  * Reinicio de Visual Studio Code para refrescar las variables de entorno en la terminal PowerShell.
  * Instalación de dependencias (`express` y `dotenv`) mediante `npm install` y arranque del servidor con `npm start` (`Servidor corriendo en http://localhost:3000`).

### Incidencia 3: Error `AADSTS900023: Specified tenant identifier 'tu-tenant-id' is neither a valid DNS name, nor a valid external domain`
* **Causa:** Una vez levantado el servidor en `http://localhost:3000`, el frontend conectó correctamente con `server.js`, pero el archivo `.env` aún conservaba los valores de plantilla de `.env.example` (`TENANT_ID=tu-tenant-id`, `CLIENT_ID`, `CLIENT_SECRET`, `ITEM_ID`).
* **Estado:** Confirmado que el DOM y la comunicación entre Frontend y Backend funcionan; queda pendiente ingresar las credenciales reales de Microsoft Entra ID y OneDrive en `.env`.

---

## 3. Checklist Pendiente para Paso a Producción / Pruebas Reales

1. **Archivo Excel en OneDrive / SharePoint:**
   * Verificar que el libro `.xlsx` tenga las 12 hojas y sus respectivas Tablas de Excel nombradas según `SEDE_TABLES` en `server.js` (ej. `Tabla_TorreDelPuerto`, `Tabla_BuenaVista`, `Tabla_Centum`, etc.).
   * Confirmar las 7 columnas exactas en cada tabla:
     `ID | Nombre Completo | ID BioStar | Fecha | Sede | Estado | Observaciones`
2. **Registro en Microsoft Entra ID (Azure Portal):**
   * Obtener `TENANT_ID`, `CLIENT_ID` y `CLIENT_SECRET`.
   * Asignar el permiso de aplicación `Files.ReadWrite.All` de Microsoft Graph con consentimiento de administrador.
3. **Configuración de `.env`:**
   * Reemplazar los valores de ejemplo en `.env` con las credenciales reales, el `ONEDRIVE_USER` (o `DRIVE_ID`) y el `ITEM_ID` del archivo `.xlsx`.
   * Reiniciar el servidor (`Ctrl + C` y `npm start`) tras guardar cambios en `.env`.
4. **Uso diario:**
   * Abrir siempre `http://localhost:3000/index.html` o `http://localhost:3000/torre-del-puerto.html` (no abrir desde puerto `5500` ni doble clic directo al archivo HTML).

---

## 4. Comandos de Referencia Rápida

```powershell
# Verificar versión de Node y npm
node -v
npm -v

# Crear archivo de variables de entorno (solo la primera vez)
Copy-Item .env.example .env

# Instalar dependencias del proyecto
npm install

# Iniciar el servidor backend y la aplicación web
npm start
```
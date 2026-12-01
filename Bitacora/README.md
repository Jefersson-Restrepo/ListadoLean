# Gestión de tarjetas Multi-Sede (Node.js + Excel en OneDrive)

## Requisitos previos
1. **Node.js 18 o superior** instalado.
2. Un archivo `.xlsx` en **OneDrive Empresarial / SharePoint** con 12 hojas y 1 Tabla de Excel por sede (`Tabla_Centum`, `Tabla_Twinsbay`, etc.), cada una con estas 7 columnas exactas:
   `ID | Nombre Completo | ID BioStar | Fecha | Sede | Estado | Observaciones`
3. Una aplicación registrada en **Microsoft Entra ID (Azure Portal)** con permiso de aplicación **`Files.ReadWrite.All`** (Microsoft Graph) y consentimiento de administrador.

## Puesta en marcha
1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Crea `.env` a partir de `.env.example` y completa `TENANT_ID`, `CLIENT_ID`, `CLIENT_SECRET`, `ONEDRIVE_USER` (o `DRIVE_ID`) e `ITEM_ID`. En PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
   Usa una cuenta de OneDrive Empresarial/SharePoint y no compartas ni subas el archivo `.env`.
3. Inicia el servidor:
   ```bash
   npm start
   ```
4. Abre `http://localhost:3000/index.html` (Consolidado) o `http://localhost:3000/torre-del-puerto.html` (Torre del puerto).

La aplicación web se sirve desde el backend Node.js; el archivo Excel se lee y actualiza en OneDrive mediante Microsoft Graph. No abras el HTML directamente desde la carpeta sincronizada de OneDrive. Para que otras personas accedan a la aplicación desde Internet, también debes desplegar el backend en un servicio compatible con Node.js; `localhost` solo está disponible en tu propio equipo.

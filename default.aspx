<!DOCTYPE html>
<%@ Register Tagprefix="SharePoint" Namespace="Microsoft.SharePoint.WebControls" Assembly="Microsoft.SharePoint, Version=16.0.0.0, Culture=neutral, PublicKeyToken=71e9bce111e9429c" %>
<html lang="es" class="h-100" xmlns:mso="urn:schemas-microsoft-com:office:office" xmlns:msdt="uuid:C2F41010-65B3-11d1-A29F-00AA00C14882">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta content="width=device-width, initial-scale=1.0" name="viewport" />
  <link href="https://tecmx.sharepoint.com/sites/Innovacion_Educativa/Competencias-IEAD/Paginas/img/LogoTEC-ico.svg" rel="icon" />
  <title>Competencias IEAD</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    body {
      box-sizing: border-box;
      font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      background-color: #f4f6f8;
    }

    header {
        background-image: url(https://tecmx.sharepoint.com/sites/Innovacion_Educativa/Competencias-IEAD/Paginas/img/header1.png);
        background-repeat: no-repeat;
        background-position: left;
        background-size: auto 100%;
    }
    .custom-bg-dark {
      background-color: #1e1b4b;
    }

    .custom-bg-medium {
      background-color: #2e2970;
    }

    .custom-bg-blue-dark {
      background-color: rgb(30 58 138/ 1);
    }

    .custom-bg-light {
      background-color: #f4f6f8;
    }

    .custom-text-blue-light {
      color: rgb(239 246 255 / 0.6);;
    }

    .sidebar-item {
      transition: all 0.3s ease;
    }

    .sidebar-item:hover {
     background-color: rgb(255 255 255 / 0.25);
      transform: translateX(4px);
    }

    .sidebar-item.active {
          background-color: rgb(30 58 138/ 0.50);
          color: rgb(255 255 255 / 1);
          box-shadow: 0 0 #0000;
          border-color: rgb(255 255 255 / 0.25);
        border-width: 1px;
        border-radius: 0.5rem;
    }

    .card {
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    }

    .badge {
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      padding: 0.25rem 0.75rem;
    }

    .org-chart {
      background-color: #f8fafc;
      background-image: radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px);
      background-size: 16px 16px;
      border-radius: 1rem;
      overflow: auto;
      padding: 2rem 1rem 3rem;
    }

    .org-chart ul {
      padding-top: 20px;
      position: relative;
      transition: all 0.3s ease;
    }

    .org-chart li {
      float: left;
      text-align: center;
      list-style-type: none;
      position: relative;
      padding: 20px 10px 0 10px;
    }

    .org-chart li::before,
    .org-chart li::after {
      content: "";
      position: absolute;
      top: 0;
      right: 50%;
      border-top: 2px solid #cbd5f5;
      width: 50%;
      height: 20px;
    }

    .org-chart li::after {
      right: auto;
      left: 50%;
      border-left: 2px solid #cbd5f5;
    }

    .org-chart li:only-child::after,
    .org-chart li:only-child::before {
      display: none;
    }

    .org-chart li:only-child {
      padding-top: 0;
    }

    .org-chart li:first-child::before,
    .org-chart li:last-child::after {
      border: 0 none;
    }

    .org-chart li:last-child::before {
      border-right: 2px solid #cbd5f5;
      border-radius: 0 5px 0 0;
    }

    .org-chart li:first-child::after {
      border-radius: 5px 0 0 0;
    }

    .org-chart ul ul::before {
      content: "";
      position: absolute;
      top: 0;
      left: 50%;
      border-left: 2px solid #cbd5f5;
      width: 0;
      height: 20px;
    }

    .org-card {
      border-radius: 0.75rem;
      border: 1px solid #e2e8f0;
      border-top: 4px solid #2563eb;
      background-color: #ffffff;
      padding: 0.75rem 1rem;
      min-width: 190px;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
    }

    .org-card.level-1 {
      border-top-color: #f97316;
    }

    .org-card.level-2 {
      border-top-color: #22c55e;
    }

    .org-card.level-3 {
      border-top-color: #a855f7;
    }

    .org-card .org-avatar {
      width: 44px;
      height: 44px;
      border-radius: 9999px;
      background: #dbeafe;
      color: #1e3a8a;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.95rem;
    }

    .org-card .org-meta {
      text-align: left;
    }

    .org-card .org-meta h4 {
      font-size: 0.9rem;
      font-weight: 700;
      color: #1f2937;
    }

    .org-card .org-meta p {
      font-size: 0.75rem;
    }

    .privileged-only {
      display: none;
    }

    .privileged-only.is-visible {
      display: flex;
    }
  </style>
</head>
<body class="h-screen">
  <div class="flex h-full">
    <!-- Sidebar -->
    <aside class="bg-blue-800 w-64 flex-shrink-0 flex flex-col">
      <div class="p-6 border-b border-white/5">
        <h1 class="text-white text-xl font-bold">Competencias</h1>
        <h2 class="custom-text-blue-light text-lg">Talento IEAD</h2>
      </div>
      <nav class="flex-1 p-4 space-y-2">
        <button type="button" data-route="Tablero" class="sidebar-item active w-full text-left px-4 py-3 text-blue-300 rounded-lg flex items-center space-x-3" aria-current="page">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <span>Tablero de Competencias</span>
        </button>
        <button type="button" data-route="Directorio" class="sidebar-item w-full text-left px-4 py-3 text-blue-300 rounded-lg flex items-center space-x-3" aria-current="false">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
          <span>Directorio de Colaboradores</span>
        </button>
        <button type="button" data-route="Organigrama" class="sidebar-item privileged-only w-full text-left px-4 py-3 text-blue-300 rounded-lg flex items-center space-x-3" aria-current="false">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7a3 3 0 116 0 3 3 0 01-6 0zm-4 10a2 2 0 114 0 2 2 0 01-4 0zm10 0a2 2 0 114 0 2 2 0 01-4 0z"></path>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v4m0 0H8m4 0h4"></path>
          </svg>
          <span>Organigrama</span>
        </button>
        <button type="button" data-route="Competencias" class="sidebar-item w-full text-left px-4 py-3 text-blue-300 rounded-lg flex items-center space-x-3" aria-current="false">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path>
          </svg>
          <span>Mapeo de Competencias</span>
        </button>
      </nav>
      <div class="p-4 text-xs text-white space-y-4">
        <img src="https://tecmx.sharepoint.com/sites/Innovacion_Educativa/Competencias-IEAD/Paginas/img/logo-tec-blanco.svg" class="h-10" alt="Tecnológico de Monterrey" />
        <p class="text-blue-100">Dirección de Innovación Educativa y Aprendizaje Digital.</p>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col">
      <header class="bg-white shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="ml-[50px]">
          <h1 id="pageHeading" class="text-2xl font-bold text-gray-800">Tablero de Competencias</h1>
          <p id="pageDescription" class="text-sm text-gray-500 max-w-2xl mt-1">Visualiza indicadores clave y accesos directos para la administración integral de competencias.</p>
        </div>
        <div id="dUser" class="inline-flex items-center gap-3 rounded-full bg-blue-50/80 px-3 py-2">
          <div id="uAvatarWrapper" class="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-100 text-indigo-800 text-sm font-semibold overflow-hidden">
            <img id="uAvatar" class="w-10 h-10 rounded-full object-cover hidden" src="" alt="Foto del usuario" />
            <span id="uInitials" class="text-sm font-bold">—</span>
          </div>
          <div class="font-medium text-heading leading-tight">
            <div id="uName" class="text-sm text-gray-800">Hola, colaborador</div>
            <div id="uRol" class="text-xs font-normal text-gray-500">Sin información</div>
          </div>
        </div>
      </header>
      <main class="flex-1 p-6 custom-bg-light overflow-auto">
        <div class="bg-white rounded-lg shadow-sm px-4 py-3 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-gray-500">
          <div class="flex items-center space-x-2">
            <span>Inicio</span>
            <svg class="w-3 h-3 text-gray-400" viewBox="0 0 16 16" fill="currentColor"><path d="M6 3.5 10.5 8 6 12.5l-.7-.7L9.1 8 5.3 4.2Z" /></svg>
            <span id="breadcrumbCurrent" class="font-semibold text-gray-700">Tablero de Competencias</span>
          </div>
          <span id="lastUpdated" class="italic text-gray-400"><!--TEXTO TIPO COMENTARIO--></span>
        </div>
        <section id="mainContent" class="space-y-6" aria-live="polite" aria-atomic="true">
          <!-- Contenido dinámico -->
        </section>
      </main>
    </div>
  </div>

  <template id="view-Tablero">
    <section class="space-y-6">
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <iframe title="TableroCompetencias-IEAD" width="600" height="636" src="https://app.powerbi.com/view?r=eyJrIjoiZWI3YzA2MWQtZGQ2MS00MDgyLWJlNmUtMjFmOWU0M2RiNGYzIiwidCI6ImM2NWEzZWE2LTBmN2MtNDAwYi04OTM0LTVhNmRjMTcwNTY0NSIsImMiOjR9" frameborder="0" allowFullScreen="true"></iframe>
      </div>
      <div class="card bg-white p-6 rounded-xl border border-gray-200">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 class="text-xl font-bold text-gray-800">Resumen de actividad</h2>
            <p class="mt-1 text-sm text-gray-500">Consulta el avance de las competencias registradas por periodo académico.</p>
          </div>
          <button type="button" class="inline-flex items-center gap-2 rounded-xl custom-bg-blue-dark px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-500" id="btnOpenDashboard">Abrir en Power BI</button>
        </div>
        <div class="mt-6 grid gap-4 md:grid-cols-2">
          <div class="rounded-2xl border border-dashed border-blue-200 bg-blue-50/60 p-5 text-sm text-blue-700">
            <h3 class="font-semibold text-blue-900">Competencias por nivel</h3>
            <p class="mt-2">Integra un objeto web de Power BI o un reporte anidado para visualizar el desglose por nivel académico.</p>
          </div>
          <div class="rounded-2xl border border-dashed border-blue-200 bg-blue-50/60 p-5 text-sm text-blue-700">
            <h3 class="font-semibold text-blue-900">Participación de escuelas</h3>
            <p class="mt-2">Destaca las escuelas con mayor actividad y los responsables asociados.</p>
          </div>
        </div>
      </div>
    </section>
  </template>

  <template id="view-Directorio">
    <section class="space-y-6">
      <div class="card bg-white p-6 rounded-xl border border-gray-200 space-y-3">
        <h2 class="text-2xl font-bold text-gray-800">Filtros</h2>
        <p class="text-sm text-gray-500">Para realizar una búsqueda selecciona algunos de los campos o escribe en "Buscar" el correo, nombre, apellido o área.</p>
        <div id="filtros" class="space-y-4">
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-8">
            <div class="sm:col-span-2 lg:col-span-2 xl:col-span-2">
              <label for="searchColaboradores" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Buscar</label>
              <input id="searchColaboradores" type="text" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200" placeholder="Nombre, apellidos, correo, nómina o área" />
            </div>
            <div>
              <label for="filterOrden" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Orden</label>
              <select id="filterOrden" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">Sin ordenar</option>
                <option value="Nombre">Nombre</option>
                <option value="Apellido">Apellido</option>
                <option value="Área">Área</option>
                <option value="Área funcional">Área funcional</option>
                <option value="Rol">Rol</option>
              </select>
            </div>
            <div>
              <label for="filterArea" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Área</label>
              <select id="filterArea" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">Todas</option>
              </select>
            </div>
            <div>
              <label for="filterAreaFuncional" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Área funcional</label>
              <select id="filterAreaFuncional" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">Todas</option>
              </select>
            </div>
            <div>
              <label for="filterLicencias" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Licencias</label>
              <select id="filterLicencias" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">Todas</option>
              </select>
            </div>
            <div>
              <label for="filterRol" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Rol</label>
              <select id="filterRol" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">Todos</option>
              </select>
            </div>
            <div>
              <label for="filterCumpleanos" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Cumpleaños</label>
              <select id="filterCumpleanos" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">Todos los meses</option>
                <option value="1">Enero</option>
                <option value="2">Febrero</option>
                <option value="3">Marzo</option>
                <option value="4">Abril</option>
                <option value="5">Mayo</option>
                <option value="6">Junio</option>
                <option value="7">Julio</option>
                <option value="8">Agosto</option>
                <option value="9">Septiembre</option>
                <option value="10">Octubre</option>
                <option value="11">Noviembre</option>
                <option value="12">Diciembre</option>
              </select>
            </div>
            <div>
              <label for="filterContrato" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Contrato</label>
              <select id="filterContrato" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                <option value="">Todos</option>
              </select>
            </div>
            <div id="filterFinContratoWrapper" class="hidden">
              <label for="filterFinContrato" class="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Fin de contrato</label>
              <select id="filterFinContrato" class="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200" disabled>
                <option value="">Todos</option>
                <option value="Semana">Semana</option>
                <option value="Mes">Mes</option>
                <option value="Año">Año</option>
                <option value="PróximoAño">Próximo año</option>
              </select>
            </div>
          </div>
          <div class="flex items-center justify-between text-xs text-gray-500">
            <span id="collaboratorStatus">Cargando colaboradores…</span>
            <button id="refreshDirectory" type="button" class="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900">
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M14.707 5.293a1 1 0 010 1.414l-2.25 2.25a1 1 0 01-1.414-1.414l.543-.543A3.5 3.5 0 006.5 7a3.5 3.5 0 00-3.432 2.786 1 1 0 01-1.964-.357A5.5 5.5 0 016.5 5a5.5 5.5 0 014.795 2.743l.748-.75a1 1 0 011.664.3zm-9.414 9.414a1 1 0 010-1.414l2.25-2.25a1 1 0 011.414 1.414l-.543.543A3.5 3.5 0 0013.5 13a3.5 3.5 0 003.432-2.786 1 1 0 111.964.357A5.5 5.5 0 0113.5 15a5.5 5.5 0 01-4.795-2.743l-.748.75a1 1 0 01-1.664-.3z" clip-rule="evenodd" /></svg>
              Actualizar
            </button>
          </div>
        </div>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" id="collaboratorGrid" aria-live="polite"></div>
    </section>
  </template>
  <template id="view-Organigrama">
    <section class="space-y-6">
      <div class="card bg-white p-6 rounded-xl border border-gray-200 space-y-3">
        <h2 class="text-2xl font-bold text-gray-800">Organigrama</h2>
        <p class="text-sm text-gray-500">Visualiza la estructura de líderes del módulo con base en los campos de liderazgo y área funcional.</p>
        <div class="flex flex-wrap gap-3 text-xs text-gray-500">
          <span class="inline-flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-blue-600"></span> Liderazgo principal</span>
          <span class="inline-flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-orange-500"></span> Liderazgo inmediato</span>
          <span class="inline-flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-green-500"></span> Liderazgo de área</span>
          <span class="inline-flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full bg-purple-500"></span> Liderazgo de proyectos</span>
        </div>
      </div>
      <div class="card bg-white p-6 rounded-xl border border-gray-200">
        <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-800">Estructura organizacional</h3>
            <p class="text-xs text-gray-500">Solo se muestran colaboradores con rol de líder.</p>
          </div>
          <p id="orgChartStatus" class="text-xs text-gray-500"></p>
        </div>
        <div id="orgChartContainer" class="org-chart w-full">
          <div class="text-sm text-gray-400 italic">Cargando organigrama…</div>
        </div>
      </div>
    </section>
  </template>

  <template id="view-Competencias">
    <section class="space-y-6">
      <div class="card bg-white p-6 rounded-xl border border-gray-200 space-y-4">
        <h2 class="text-2xl font-bold text-gray-800">Mapa de competencias</h2>
        <p class="text-sm text-gray-500">Explora las competencias alineadas a cada unidad de formación y registra novedades en tiempo real.</p>
        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div class="rounded-2xl border border-gray-200 bg-white p-5">
            <h3 class="text-base font-semibold text-gray-800">Catálogo general</h3>
            <p class="mt-2 text-sm text-gray-600">Consulta todas las competencias disponibles por temática o nivel.</p>
            <a href="lista.aspx" class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">Abrir catálogo<span aria-hidden="true">→</span></a>
          </div>
          <div class="rounded-2xl border border-gray-200 bg-white p-5">
            <h3 class="text-base font-semibold text-gray-800">Registrar actualización</h3>
            <p class="mt-2 text-sm text-gray-600">Captura cambios en competencias y adjunta evidencias relevantes.</p>
            <a href="formulario-EDA.aspx" class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">Ir al formulario<span aria-hidden="true">→</span></a>
          </div>
          <div class="rounded-2xl border border-gray-200 bg-white p-5">
            <h3 class="text-base font-semibold text-gray-800">Seguimiento por campus</h3>
            <p class="mt-2 text-sm text-gray-600">Integra un reporte segmentado por campus y responsables académicos.</p>
            <button type="button" class="mt-4 inline-flex items-center gap-2 rounded-xl custom-bg-blue-dark px-3.5 py-2 text-sm font-semibold text-white hover:bg-orange-500">Ver reporte</button>
          </div>
        </div>
      </div>
      <div class="card bg-white p-6 rounded-xl border border-gray-200">
        <h3 class="text-lg font-semibold text-gray-800">Notas y recordatorios</h3>
        <ul class="mt-3 space-y-2 text-sm text-gray-600 list-disc list-inside">
          <li>Mantén actualizado el estado de cada competencia y valida la información con los responsables.</li>
          <li>Utiliza etiquetas y filtros para agilizar las búsquedas dentro del catálogo.</li>
          <li>Revisa las versiones y comentarios generados durante el proceso de revisión.</li>
        </ul>
      </div>
    </section>
  </template>

  <script src="/_layouts/15/MicrosoftAjax.js"></script>
  <script src="/_layouts/15/ScriptResx.ashx?name=sp.res&amp;culture=en-us"></script>
  <script src="/_layouts/15/sp.runtime.js"></script>
  <script src="/_layouts/15/SP.Core.js"></script>
  <script src="/_layouts/15/sp.js"></script>
  <script src="/_layouts/15/sp.init.js"></script>
  <script src="https://tecmx.sharepoint.com/sites/Innovacion_Educativa/Competencias-IEAD/Paginas/resources/script.js"></script>
</body>
</html>
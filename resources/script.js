(function () {
    const SITE_ABSOLUTE_URL = "https://tecmx.sharepoint.com/sites/Innovacion_Educativa/Competencias-IEAD";
    const DEFAULT_ROUTE = "Tablero";
    const ROUTES = {
      Tablero: {
        templateId: "view-Tablero",
        heading: "Tablero de Competencias",
        description: "Visualiza indicadores y accesos directos para la administración integral de competencias."
      },
      Directorio: {
        templateId: "view-Directorio",
        heading: "Directorio de Colaboradores",
        description: "Accede al detalle de los colaboradores y responsables clave de las competencias."
      },
      Organigrama: {
        templateId: "view-Organigrama",
        heading: "Organigrama",
        description: "Consulta la estructura de liderazgo basada en los responsables inmediatos y de área."
      },
      Competencias: {
        templateId: "view-Competencias",
        heading: "Mapeo de competencias",
        description: "Explora el catálogo y mantén actualizado el estatus de cada competencia registrada."
      }
    };

    const routeKeys = Object.keys(ROUTES);
    const mainContent = document.getElementById("mainContent");
    const pageHeading = document.getElementById("pageHeading");
    const pageDescription = document.getElementById("pageDescription");
    const breadcrumbCurrent = document.getElementById("breadcrumbCurrent");
    const lastUpdatedLabel = document.getElementById("lastUpdated");
    const navButtons = Array.prototype.slice.call(document.querySelectorAll("[data-route]"));
    const userName = document.getElementById("uName");
    const userRole = document.getElementById("uRol");
    const userAvatar = document.getElementById("uAvatar");
    const userInitials = document.getElementById("uInitials");
    let userProfile = null;
    let userProfilePromise = null;
    const privilegedDirectoryUsers = [
      {
        email: "riveracoutino@tec.mx",
        level: "admin"
      },
      {
        email: "bpuente@tec.mx",
        level: "editor"
      },
      {
        email: "castro.luisa@tec.mx",
        level: "editor"
      },
      {
        email: "apuente@tec.mx",
        level: "editor"
      },
      {
        email: "lucio_alfredo@tec.mx",
        level: "editor"
      },
      {
        email: "afuster@tec.mx",
        level: "editor"
      }
    ];

    const directoryState = {
      all: [],
      filters: {
        search: "",
        orden: "",
        area: "",
        areaFuncional: "",
        contrato: "",
        licencias: "",
        finContrato: "",
        rol: "",
        cumpleanos: ""
      },
      elements: {},
      isLoading: false,
      selected: null,
      canViewPhotos: false,
      isEditing: false
    };

    const orgChartState = {
      elements: {},
      leaders: [],
      isLoading: false
    };

    function getDirectoryElements() {
      return {
        search: document.getElementById("searchColaboradores"),
        orden: document.getElementById("filterOrden"),
        area: document.getElementById("filterArea"),
        areaFuncional: document.getElementById("filterAreaFuncional"),
        contrato: document.getElementById("filterContrato"),
        licencias: document.getElementById("filterLicencias"),
        finContrato: document.getElementById("filterFinContrato"),
        finContratoWrapper: document.getElementById("filterFinContratoWrapper"),
        rol: document.getElementById("filterRol"),
        cumpleanos: document.getElementById("filterCumpleanos"),
        grid: document.getElementById("collaboratorGrid"),
        status: document.getElementById("collaboratorStatus"),
        refresh: document.getElementById("refreshDirectory"),
        drawer: document.getElementById("collaboratorDrawer"),
        drawerOverlay: document.getElementById("collaboratorDrawerOverlay"),
        drawerClose: document.getElementById("collaboratorDrawerClose"),
        drawerEdit: document.getElementById("collaboratorDrawerEdit"),
        drawerTitle: document.getElementById("collaboratorDrawerTitle"),
        drawerSubtitle: document.getElementById("collaboratorDrawerSubtitle"),
        drawerBody: document.getElementById("collaboratorDrawerBody")
      };
    }

    function setDirectoryStatus(message, isError) {
      if (!directoryState.elements.status) { return; }
      directoryState.elements.status.textContent = message;
      directoryState.elements.status.className = isError ? "text-xs text-red-600" : "text-xs text-gray-500";
    }

    function createOptionElements(values) {
      return values
        .filter(Boolean)
        .sort(function (a, b) { return a.localeCompare(b, "es", { sensitivity: "base" }); })
        .map(function (value) {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = value;
          return option;
        });
    }

    function updateSelectOptions(selectElement, values, defaultLabel) {
      if (!selectElement) { return; }
      const current = selectElement.value;
      selectElement.innerHTML = "";
      const baseOption = document.createElement("option");
      baseOption.value = "";
      baseOption.textContent = defaultLabel;
      selectElement.appendChild(baseOption);
      createOptionElements(Array.from(new Set(values))).forEach(function (opt) {
        selectElement.appendChild(opt);
      });
      if (current && values.indexOf(current) === -1) {
        selectElement.value = "";
      } else {
        selectElement.value = current;
      }
    }

    function normalizeMultiChoiceValue(value) {
      if (!value) { return []; }
      if (Array.isArray(value)) {
        return value.filter(Boolean).map(function (item) { return String(item).trim(); }).filter(Boolean);
      }
      if (typeof value === "string") {
        return value
          .split(/;#|;/)
          .map(function (item) { return item.trim(); })
          .filter(Boolean);
      }
      return [];
    }

    function matchSearch(collaborator, searchTerm) {
      if (!searchTerm) { return true; }
      const needle = searchTerm.toLowerCase();
      const fields = [
        collaborator.apellidoPaterno,
        collaborator.apellidoMaterno,
        collaborator.nombre,
        collaborator.correo,
        collaborator.nomina,
        collaborator.area,
        collaborator.areaFuncional
      ];
      return fields.some(function (value) {
        return value && value.toLowerCase().indexOf(needle) !== -1;
      });
    }

    function getSortValue(collaborator, sortBy) {
      if (!sortBy) { return ""; }
      if (sortBy === "Nombre") {
        return collaborator.nombre || "";
      }
      if (sortBy === "Apellido") {
        return [collaborator.apellidoPaterno, collaborator.apellidoMaterno].filter(Boolean).join(" ");
      }
      if (sortBy === "Área") {
        return collaborator.area || "";
      }
      if (sortBy === "Área funcional") {
        return collaborator.areaFuncional || "";
      }
      if (sortBy === "Rol") {
        return collaborator.rol || "";
      }
      return "";
    }

    function sortCollaborators(list, sortBy) {
      if (!sortBy) { return list; }
      const collator = new Intl.Collator("es", { sensitivity: "base" });
      return list.slice().sort(function (a, b) {
        const aValue = getSortValue(a, sortBy);
        const bValue = getSortValue(b, sortBy);
        return collator.compare(aValue, bValue);
      });
    }

    function sortByContractEndDate(list) {
      return list.slice().sort(function (a, b) {
        const aDate = getDateValue(a.fechaDeCierreDeContrato);
        const bDate = getDateValue(b.fechaDeCierreDeContrato);
        if (!aDate && !bDate) { return 0; }
        if (!aDate) { return 1; }
        if (!bDate) { return -1; }
        return aDate - bDate;
      });
    }

    function applyDirectoryFilters() {
      if (!directoryState.elements.grid) { return; }
      updateFinContratoVisibility();
      const searchFiltered = directoryState.filters.search
        ? directoryState.all.filter(function (item) { return matchSearch(item, directoryState.filters.search); })
        : directoryState.all.slice();

      const areaOptions = searchFiltered.map(function (item) { return item.area; });

      const afterArea = directoryState.filters.area
        ? searchFiltered.filter(function (item) { return item.area === directoryState.filters.area; })
        : searchFiltered;

      const areaFuncionalOptions = afterArea.map(function (item) { return item.areaFuncional; });

      const afterAreaFuncional = directoryState.filters.areaFuncional
        ? afterArea.filter(function (item) { return item.areaFuncional === directoryState.filters.areaFuncional; })
        : afterArea;

      const contratoOptions = afterAreaFuncional.map(function (item) { return item.contrato; });

      const afterContrato = directoryState.filters.contrato
        ? afterAreaFuncional.filter(function (item) { return item.contrato === directoryState.filters.contrato; })
        : afterAreaFuncional;

      const licenciasOptions = [];
      afterContrato.forEach(function (item) {
        const values = normalizeMultiChoiceValue(item.licencias);
        values.forEach(function (value) {
          licenciasOptions.push(value);
        });
      });

      const afterLicencias = directoryState.filters.licencias
        ? afterContrato.filter(function (item) {
          return normalizeMultiChoiceValue(item.licencias).indexOf(directoryState.filters.licencias) !== -1;
        })
        : afterContrato;

      const afterFinContrato = directoryState.filters.finContrato
        ? afterLicencias.filter(function (item) {
          return matchesContractEndPeriod(item, directoryState.filters.finContrato);
        })
        : afterLicencias;

      const afterCumpleanos = directoryState.filters.cumpleanos
        ? afterFinContrato.filter(function (item) {
          return getBirthMonthValue(item) === directoryState.filters.cumpleanos;
        })
        : afterFinContrato;

      const rolOptions = afterCumpleanos.map(function (item) { return item.rol; });

      const filtered = directoryState.filters.rol
        ? afterCumpleanos.filter(function (item) { return item.rol === directoryState.filters.rol; })
        : afterCumpleanos;

      updateSelectOptions(directoryState.elements.area, areaOptions, "Todas");
      updateSelectOptions(directoryState.elements.areaFuncional, areaFuncionalOptions, "Todas");
      updateSelectOptions(directoryState.elements.contrato, contratoOptions, "Todos");
      updateSelectOptions(directoryState.elements.licencias, licenciasOptions, "Todas");
      updateSelectOptions(directoryState.elements.rol, rolOptions, "Todos");

     const shouldSortByContractEnd = isTemporalContract(directoryState.filters.contrato);
      const ordered = shouldSortByContractEnd
        ? sortByContractEndDate(filtered)
        : sortCollaborators(filtered, directoryState.filters.orden);

      renderCollaborators(ordered);
    }

    function getBirthMonthValue(collaborator) {
      if (!collaborator || !collaborator.fechaNacimiento) { return ""; }
      const dateValue = collaborator.fechaNacimiento instanceof Date
        ? collaborator.fechaNacimiento
        : new Date(collaborator.fechaNacimiento);
      if (Number.isNaN(dateValue.getTime())) { return ""; }
      return String(dateValue.getMonth() + 1);
    }

    function getDateValue(dateValue) {
      if (!dateValue) { return null; }
      const parsed = dateValue instanceof Date ? dateValue : new Date(dateValue);
      if (Number.isNaN(parsed.getTime())) { return null; }
      return parsed;
    }

    function isSameMonth(dateValue, reference) {
      return dateValue.getFullYear() === reference.getFullYear() && dateValue.getMonth() === reference.getMonth();
    }

    function isSameYear(dateValue, reference) {
      return dateValue.getFullYear() === reference.getFullYear();
    }

    function isNextCalendarYear(dateValue, reference) {
      return dateValue.getFullYear() === reference.getFullYear() + 1;
    }

    function isWithinCurrentWeek(dateValue, reference) {
      const ref = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
      const dayOfWeek = ref.getDay();
      const diffToMonday = (dayOfWeek + 6) % 7;
      const weekStart = new Date(ref);
      weekStart.setDate(ref.getDate() - diffToMonday);
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      return dateValue >= weekStart && dateValue <= weekEnd;
    }

    function matchesContractEndPeriod(collaborator, period) {
      const dateValue = getDateValue(collaborator.fechaDeCierreDeContrato);
      if (!period) { return true; }
      if (!dateValue) { return false; }
      const now = new Date();
      if (period === "Semana") {
        return isWithinCurrentWeek(dateValue, now);
      }
      if (period === "Mes") {
        return isSameMonth(dateValue, now);
      }
      if (period === "Año") {
        return isSameYear(dateValue, now);
      }
      if (period === "PróximoAño") {
        return isNextCalendarYear(dateValue, now);
      }
      return true;
    }

    function isTemporalContract(value) {
      if (!value) { return false; }
      return value.toString().trim().toLowerCase() === "temporal";
    }

    function updateFinContratoVisibility() {
      const elements = directoryState.elements;
      if (!elements.finContrato) { return; }
      const isTemporal = isTemporalContract(directoryState.filters.contrato);
      if (elements.finContratoWrapper) {
        elements.finContratoWrapper.classList.toggle("hidden", !isTemporal);
      }
      elements.finContrato.disabled = !isTemporal;
      if (!isTemporal) {
        elements.finContrato.value = "";
        directoryState.filters.finContrato = "";
      }
    }

    function renderCollaborators(list) {
      const grid = directoryState.elements.grid;
      if (!grid) { return; }
      grid.innerHTML = "";
      if (directoryState.isLoading) {
        setDirectoryStatus("Cargando colaboradores…", false);
        return;
      }

      if (!list || list.length === 0) {
        setDirectoryStatus("No hay colaboradores que coincidan con los filtros.", false);
        return;
      }

      setDirectoryStatus(`${list.length} colaborador${list.length === 1 ? "" : "es"} encontrado${list.length === 1 ? "" : "s"}.`, false);

      list.forEach(function (item) {
        const avatarInitials = ((item.nombre || " ").charAt(0) + (item.apellidoPaterno || " ").charAt(0)).trim().toUpperCase() || "?";
        const fullName = [item.nombre, item.apellidoPaterno, item.apellidoMaterno].filter(Boolean).join(" ");
        const showPhoto = directoryState.canViewPhotos && item.photoUrl;
        const avatarClasses = [
          "flex",
          "items-center",
          "justify-center",
          "w-20",
          "h-20",
          "rounded-full",
          "bg-indigo-100",
          "text-indigo-800",
          "text-xl",
          "font-bold",
          "mb-2"
        ];
        if (directoryState.canViewPhotos && item.userProfileFound === false) {
          avatarClasses.push("border-2", "border-red-500");
        }
        const avatarContent = showPhoto
          ? `<img src="${item.photoUrl}" alt="Foto de ${fullName || "colaborador"}" class="w-full h-full rounded-full object-cover" />`
          : avatarInitials;
        const endDateText = formatDateValue(item.fechaDeCierreDeContrato);
        const finContratoHtml = isTemporalContract(item.contrato)
          ? `<span class="text-xs text-gray-500">Fin de contrato: ${endDateText || "Sin dato"}</span>`
          : "";
        const card = document.createElement("button");
        card.type = "button";
        card.className = "relative w-full card bg-white rounded-xl border border-gray-200 text-left focus:outline-none focus:ring-2 focus:ring-blue-500/40";

        card.innerHTML = `
  <div class="w-full p-4 border border-default bg-gray-950/5 rounded-t-xl">
    <div class="grid grid-cols-2">
      <div class="col-span-2 sm:col-span-1">
        <span class="badge custom-bg-blue-dark text-white inline-flex items-center">
          ${item.rol || "Sin rol"}
        </span>
      </div>
      <div class="flex justify-end col-span-1">
        <span class="text-xs text-gray-500">${item.area || "Área no asignada"}</span>
      </div>
    </div>
  </div>
  <div class="p-5">
    <div class="flex flex-col items-center text-center space-y-1">
      <div class="${avatarClasses.join(" ")}">
        ${avatarContent}
      </div>
      <h5 class="text-lg font-semibold tracking-tight text-heading">${fullName}</h5>
      <span class="text-sm text-body">${item.nombreDeRol || ""}</span>
      <span class="text-sm text-gray-600">${item.correo || ""}</span>
      <span class="text-xs text-gray-500">Nómina: ${item.nomina || "Sin dato"}</span>
      <span class="text-xs text-gray-500">Área funcional: ${item.areaFuncional || "Sin dato"}</span>
      <span class="text-xs text-gray-500">Contrato: ${item.contrato || "Sin dato"}</span>
      ${finContratoHtml}
    </div>
  </div>`;
        card.addEventListener("click", function () {
          openCollaboratorDrawer(item);
        });
        grid.appendChild(card);
      });
    }

    function getOrgChartElements() {
      return {
        container: document.getElementById("orgChartContainer"),
        status: document.getElementById("orgChartStatus")
      };
    }

    function normalizeText(value) {
      if (!value) { return ""; }
      return value
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
    }

    function isLeaderRole(rol, nombreDeRol) {
      const normalizedRol = normalizeText(rol);
      const normalizedNombreDeRol = normalizeText(nombreDeRol);
      return normalizedRol.includes("lider") || normalizedNombreDeRol.includes("lider");
    }

    function getFullName(collaborator) {
      return [collaborator.nombre, collaborator.apellidoPaterno, collaborator.apellidoMaterno].filter(Boolean).join(" ");
    }

    function normalizeEmail(value) {
      return (value || "").toString().trim().toLowerCase();
    }

    function getPrivilegedDirectoryUser(profile) {
      if (!profile || !profile.correo) { return null; }
      const email = normalizeEmail(profile.correo);
      return privilegedDirectoryUsers.find(function (user) {
        return normalizeEmail(user.email) === email;
      }) || null;
    }

    function isPrivilegedDirectoryUser(profile) {
      return Boolean(getPrivilegedDirectoryUser(profile));
    }

    function canViewDirectoryPhotos(profile) {
      const privilegedUser = getPrivilegedDirectoryUser(profile);
      return Boolean(privilegedUser && privilegedUser.level === "admin");
    }

    function setOrganigramaNavVisibility(profile) {
      const canView = isPrivilegedDirectoryUser(profile);
      const button = navButtons.find(function (navButton) {
        return navButton.getAttribute("data-route") === "Organigrama";
      });
      if (!button) { return; }
      if (canView) {
        button.classList.add("is-visible");
        button.setAttribute("aria-hidden", "false");
        button.hidden = false;
        button.style.display = "";
      } else {
        button.classList.remove("is-visible");
        button.setAttribute("aria-hidden", "true");
        button.hidden = true;
        button.style.display = "none";
      }
    }

    function getAllowedRoute(route) {
      if (route !== "Organigrama") {
        return Promise.resolve(route);
      }
      return loadUserProfile().then(function (profile) {
        return isPrivilegedDirectoryUser(profile) ? route : DEFAULT_ROUTE;
      });
    }

    function getUserCollaboratorRecord(collaborators, profile) {
      if (!profile || !profile.correo) { return null; }
      const email = normalizeEmail(profile.correo);
      return collaborators.find(function (collaborator) {
        return normalizeEmail(collaborator.correo) === email;
      }) || null;
    }

    function collectHierarchyReports(collaborators, rootNames) {
      const reports = [];
      const queue = rootNames.slice();
      const seen = new Set();
      const byLeader = new Map();

      collaborators.forEach(function (collaborator) {
        const leaderKey = normalizeText(collaborator.liderInmediato);
        if (!leaderKey) { return; }
        if (!byLeader.has(leaderKey)) {
          byLeader.set(leaderKey, []);
        }
        byLeader.get(leaderKey).push(collaborator);
      });

      while (queue.length > 0) {
        const leaderKey = queue.shift();
        const directReports = byLeader.get(leaderKey) || [];
        directReports.forEach(function (collaborator) {
          if (seen.has(collaborator.id)) { return; }
          seen.add(collaborator.id);
          reports.push(collaborator);
          if (isLeaderRole(collaborator.rol, collaborator.nombreDeRol)) {
            const collaboratorName = normalizeText(getFullName(collaborator));
            if (collaboratorName) {
              queue.push(collaboratorName);
            }
          }
        });
      }

      return reports;
    }

    function filterDirectoryForUser(collaborators, profile) {
      if (!collaborators || collaborators.length === 0) { return []; }
      if (isPrivilegedDirectoryUser(profile)) {
        return collaborators.slice();
      }
      const userRecord = getUserCollaboratorRecord(collaborators, profile);
      const leaderName = userRecord
        ? normalizeText(getFullName(userRecord))
        : normalizeText([profile && profile.nombres, profile && profile.apellidos].filter(Boolean).join(" "));
      if (!leaderName) {
        return [];
      }
      const isLeader = userRecord ? isLeaderRole(userRecord.rol, userRecord.nombreDeRol) : false;
      if (!isLeader) {
        return [];
      }
      return collectHierarchyReports(collaborators, [leaderName]);
    }

    function buildOrgTree(leaders) {
      const map = new Map();
      const roots = [];

      leaders.forEach(function (leader) {
        const fullName = getFullName(leader);
        const key = normalizeText(fullName);
        const node = {
          key,
          name: fullName || leader.correo || "Sin nombre",
          area: leader.area || "Área no asignada",
          areaFuncional: leader.areaFuncional || "Área funcional no asignada",
          children: [],
          leader
        };
        if (!map.has(key)) {
          map.set(key, node);
        }
      });

      leaders.forEach(function (leader) {
        const fullName = getFullName(leader);
        const key = normalizeText(fullName);
        const node = map.get(key);
        if (!node) { return; }
        const immediateBoss = normalizeText(leader.liderInmediato);
        const areaBoss = normalizeText(leader.liderArea);
        const parent = (immediateBoss && map.get(immediateBoss)) || (areaBoss && map.get(areaBoss));
        if (parent && parent !== node) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      });

      return roots;
    }

    function getOrgCardLevel(level) {
      if (level <= 0) {
        return 0;
      }
      return Math.min(level, 3);
    }

    function createOrgCard(node, level) {
      const card = document.createElement("div");
      const levelClass = `level-${getOrgCardLevel(level)}`;
      card.className = `org-card ${levelClass}`;

      const avatar = document.createElement("div");
      avatar.className = "org-avatar";
      const initials = node.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(function (segment) { return segment.charAt(0); })
        .join("")
        .toUpperCase() || "?";
      avatar.textContent = initials;

      const meta = document.createElement("div");
      meta.className = "org-meta";
      const name = document.createElement("h4");
      name.textContent = node.name;
      const role = document.createElement("div");
      let textoLimpioareRolNombre = stripHTML(node.leader.nombreDeRol);
      role.textContent = textoLimpioareRolNombre || node.leader.rol || "Líder";
      role.classList.add("text-xs", "pb-2", "text-gray-500", "border-b", "border-gray-950/5");
      const area = document.createElement("div");
      let textoLimpioareAreaFuncional = stripHTML(node.areaFuncional);
      area.textContent = `${textoLimpioareAreaFuncional}`;
      area.classList.add("text-xs", "pt-2", "text-gray-800");

      meta.appendChild(name);
      meta.appendChild(role);
      meta.appendChild(area);

      card.appendChild(avatar);
      card.appendChild(meta);
      return card;
    }

    function renderOrgTree(nodes, level) {
      const list = document.createElement("ul");
      //grid grid-flow-col
        list.classList.add("grid", "grid-flow-col");
      nodes.forEach(function (node) {
        const item = document.createElement("li");
        item.appendChild(createOrgCard(node, level));
        if (node.children.length > 0) {
          item.appendChild(renderOrgTree(node.children, level + 1));
        }
        list.appendChild(item);
      });
      return list;
    }

    function updateOrgChartStatus(message, isError) {
      const status = orgChartState.elements.status;
      if (!status) { return; }
      status.textContent = message;
      status.className = isError ? "text-xs text-red-600" : "text-xs text-gray-500";
    }

    function renderOrgChart(leaders) {
      const container = orgChartState.elements.container;
      if (!container) { return; }
      container.innerHTML = "";
      if (orgChartState.isLoading) {
        updateOrgChartStatus("Cargando organigrama…", false);
        container.innerHTML = "<div class=\"text-sm text-gray-400 italic\">Cargando organigrama…</div>";
        return;
      }

      if (!leaders || leaders.length === 0) {
        updateOrgChartStatus("No hay líderes disponibles para mostrar.", false);
        container.innerHTML = "<div class=\"text-sm text-gray-400 italic\">No se encontraron líderes en el directorio.</div>";
        return;
      }

      const roots = buildOrgTree(leaders);
      updateOrgChartStatus(`${leaders.length} líder${leaders.length === 1 ? "" : "es"} en el organigrama.`, false);
      const chart = renderOrgTree(roots, 0);
      container.appendChild(chart);
    }

    function formatRole(rol, nombreDeRol) {
      if (rol && nombreDeRol) { 
        let textoLimpioRol = stripHTML(nombreDeRol);
        return `${rol} - ${textoLimpioRol}`; }
      return rol || nombreDeRol || "";
    }

    function formatDateValue(value) {
      if (!value) { return ""; }
      const dateValue = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(dateValue.getTime())) { return value; }
      return dateValue.toLocaleDateString("es-MX", { dateStyle: "medium" });
    }
    

    function getFirstLine(value) {
      if (!value) { return ""; }
      const textValue = String(value);
      const lines = textValue.split(/\r\n|\n|\r/);
      return lines[0] || "";
    }

    function formatValue(value) {
      if (value === null || value === undefined || value === "") { return "Sin dato"; }
      return value;
    }

    function renderDrawerRows(rows) {
      return rows.map(function (row) {
        return `
  <div class="rounded-lg border border-gray-100 bg-gray-50/80 px-4 py-3">
    <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">${row.label}</p>
    <p class="mt-1 text-sm font-medium text-gray-800">${formatValue(row.value)}</p>
  </div>`;
      }).join("");
    }
    function stripHTML(html) {
      const temp = document.createElement("div");
      temp.innerHTML = html;
      return temp.textContent || temp.innerText || "";
    }

    const formFieldDefinitions = [
      { label: "ACTIVO", name: "activo", type: "select", options: ["Sí", "No"] },
      { label: "NOMBRE", name: "nombre", type: "text" },
      { label: "Apellido paterno", name: "apellidoPaterno", type: "text" },
      { label: "Apellido materno", name: "apellidoMaterno", type: "text" },
      { label: "NÓMINA", name: "nomina", type: "text" },
      { label: "CORREO ELECTRÓNICO", name: "correo", type: "text" },
      { label: "ROL", name: "rol", type: "select", options: ["AF", "ARQ", "CA", "CO", "DeM", "DG", "DI", "DiM", "DW", "Especialista", "GC", "GP", "ING", "Inventario", "Líder", "Líder I", "MD", "Operador", "PRO", "Profesor", "PW"] },
      { label: "NOMBRE DEL ROL", name: "nombreDeRol", type: "select" },
      { label: "CONTRATO", name: "contrato", type: "select" },
      { label: "LÍDER INMEDIATO", name: "liderInmediato", type: "text" },
      { label: "ÁREA FUNCIONAL", name: "areaFuncional", type: "text" },
      { label: "ÁREA", name: "area", type: "select" },
      { label: "LÍDER ÁREA", name: "liderArea", type: "select" },
      { label: "CUMPLEAÑOS", name: "fechaNacimiento", type: "timepicker" },
      { label: "GÉNERO", name: "genero", type: "select", options: [{ value: "H", label: "Hombre" }, { value: "M", label: "Mujer" }] },
      { label: "HIJOS", name: "hijos", type: "text" },
      { label: "ESTADO CIVIL", name: "estadoCivil", type: "select", options: ["Casad", "Casado", "Divorciada", "Divorciado", "Soltera", "Soltero"] },
      { label: "¿PERFIL DE PROFESOR, DOCENTE O SIMILAR?", name: "perfilDocente", type: "select", options: ["Sí", "No"] },
      { label: "INGRESO", name: "ingreso", type: "timepicker" },
      { label: "NIVEL DE ESTUDIOS", name: "nivelDeEstudios", type: "select" },
      { label: "REMOTO", name: "remoto", type: "select", options: ["Sí", "No"] },
      { label: "INGRESO TEC (TYC)", name: "fechaDeIngresoTyC", type: "timepicker" },
      { label: "FECHA DE CIERRE DE CONTRATO", name: "fechaDeCierreDeContrato", type: "timepicker" },
      { label: "OBSERVACIONES", name: "observaciones", type: "textarea" }
    ];

    function getDynamicSelectOptions(fieldName, currentValue) {
      const values = directoryState.all.map(function (item) { return item[fieldName]; }).filter(Boolean);
      if (currentValue && values.indexOf(currentValue) === -1) {
        values.push(currentValue);
      }
      return Array.from(new Set(values))
        .sort(function (a, b) { return a.localeCompare(b, "es", { sensitivity: "base" }); })
        .map(function (value) { return { value: value, label: value }; });
    }

    function normalizeSelectOptions(options, fieldName, currentValue) {
      if (!options || options.length === 0) {
        return getDynamicSelectOptions(fieldName, currentValue);
      }
      return options.map(function (option) {
        if (typeof option === "string") {
          return { value: option, label: option };
        }
        return option;
      });
    }

    function toInputDateValue(value) {
      if (!value) { return ""; }
      const parsed = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(parsed.getTime())) { return ""; }
      const year = parsed.getFullYear();
      const month = String(parsed.getMonth() + 1).padStart(2, "0");
      const day = String(parsed.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    function setDrawerEditState(isEditing) {
      directoryState.isEditing = isEditing;
      if (directoryState.elements.drawerEdit) {
        directoryState.elements.drawerEdit.textContent = isEditing ? "Cancelar edición" : "Editar";
      }
    }

    function getDrawerRows(collaborator) {
      const rolLabel = formatRole(collaborator.rol, collaborator.nombreDeRol);
      return [
        { label: "Activo", value: collaborator.activo },
        { label: "Nombre", value: collaborator.nombre },
        { label: "Apellido paterno", value: collaborator.apellidoPaterno },
        { label: "Apellido materno", value: collaborator.apellidoMaterno },
        { label: "Nómina", value: collaborator.nomina },
        { label: "Correo electrónico", value: collaborator.correo },
        { label: "Rol", value: rolLabel },
        { label: "Nombre del rol", value: collaborator.nombreDeRol },
        { label: "Contrato", value: collaborator.contrato },
        { label: "Líder inmediato", value: collaborator.liderInmediato },
        { label: "Área funcional", value: collaborator.areaFuncional },
        { label: "Área", value: collaborator.area },
        { label: "Líder área", value: collaborator.liderArea },
        { label: "Cumpleaños", value: formatDateValue(collaborator.fechaNacimiento) },
        { label: "Género", value: collaborator.genero },
        { label: "Hijos", value: getFirstLine(collaborator.hijos) },
        { label: "Estado civil", value: collaborator.estadoCivil },
        { label: "¿Perfil de profesor, docente o similar?", value: collaborator.perfilDocente },
        { label: "Ingreso", value: formatDateValue(collaborator.ingreso) },
        { label: "Nivel de estudios", value: collaborator.nivelDeEstudios },
        { label: "Remoto", value: collaborator.remoto },
        { label: "Ingreso Tec (TyC)", value: formatDateValue(collaborator.fechaDeIngresoTyC) },
        { label: "Fecha de cierre de contrato", value: formatDateValue(collaborator.fechaDeCierreDeContrato) },
        { label: "Observaciones", value: collaborator.observaciones }
      ];
    }

    function renderCollaboratorDetails(collaborator) {
      const elements = directoryState.elements;
      if (!elements.drawerBody) { return; }
      elements.drawerBody.innerHTML = renderDrawerRows(getDrawerRows(collaborator));
      setDrawerEditState(false);
    }

    function renderCollaboratorEditForm(collaborator) {
      const elements = directoryState.elements;
      if (!elements.drawerBody) { return; }

      const form = document.createElement("form");
      form.id = "collaboratorEditForm";
      form.className = "space-y-4";

      formFieldDefinitions.forEach(function (field) {
        const wrapper = document.createElement("div");
        const label = document.createElement("label");
        label.className = "block text-xs font-semibold text-gray-500 uppercase tracking-wide";
        label.setAttribute("for", `collab-${field.name}`);
        label.textContent = field.label;
        wrapper.appendChild(label);

        let input;
        if (field.type === "textarea") {
          input = document.createElement("textarea");
          input.rows = 3;
          input.value = collaborator[field.name] || "";
          input.className = "mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200";
        } else if (field.type === "select") {
          input = document.createElement("select");
          input.className = "mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200";
          const placeholder = document.createElement("option");
          placeholder.value = "";
          placeholder.textContent = "Selecciona";
          input.appendChild(placeholder);
          const options = normalizeSelectOptions(field.options, field.name, collaborator[field.name]);
          options.forEach(function (option) {
            const opt = document.createElement("option");
            opt.value = option.value;
            opt.textContent = option.label;
            input.appendChild(opt);
          });
          input.value = collaborator[field.name] || "";
        } else {
          input = document.createElement("input");
          input.type = field.type === "timepicker" ? "date" : "text";
          input.value = field.type === "timepicker"
            ? toInputDateValue(collaborator[field.name])
            : (collaborator[field.name] || "");
          input.className = "mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200";
        }

        input.id = `collab-${field.name}`;
        input.name = field.name;
        wrapper.appendChild(input);
        form.appendChild(wrapper);
      });

      const actions = document.createElement("div");
      actions.className = "flex items-center justify-between gap-3 pt-2";
      const status = document.createElement("span");
      status.id = "collaboratorEditStatus";
      status.className = "text-xs text-gray-500";
      const buttons = document.createElement("div");
      buttons.className = "flex items-center gap-2";

      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.className = "rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50";
      cancelButton.textContent = "Cancelar";
      cancelButton.addEventListener("click", function () {
        renderCollaboratorDetails(collaborator);
      });

      const saveButton = document.createElement("button");
      saveButton.type = "submit";
      saveButton.className = "rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700";
      saveButton.textContent = "Guardar cambios";

      buttons.appendChild(cancelButton);
      buttons.appendChild(saveButton);
      actions.appendChild(status);
      actions.appendChild(buttons);
      form.appendChild(actions);

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const formData = {};
        formFieldDefinitions.forEach(function (field) {
          const input = form.querySelector(`[name="${field.name}"]`);
          if (!input) { return; }
          let value = input.value;
          if (field.type === "timepicker") {
            value = value ? new Date(value) : null;
          } else {
            value = value ? value.trim() : "";
          }
          formData[field.name] = value;
        });

        status.textContent = "Guardando cambios...";
        status.className = "text-xs text-gray-500";
        saveButton.disabled = true;
        cancelButton.disabled = true;

        updateCollaboratorRecord(collaborator.id, formData)
          .then(function () {
            Object.assign(collaborator, formData);
            const index = directoryState.all.findIndex(function (item) { return item.id === collaborator.id; });
            if (index > -1) {
              directoryState.all[index] = Object.assign({}, directoryState.all[index], formData);
            }
            status.textContent = "Cambios guardados.";
            saveButton.disabled = false;
            cancelButton.disabled = false;
            applyDirectoryFilters();
            renderCollaboratorDetails(collaborator);
          })
          .catch(function (error) {
            status.textContent = `No se pudo guardar: ${error.message}`;
            status.className = "text-xs text-red-600";
            saveButton.disabled = false;
            cancelButton.disabled = false;
          });
      });

      elements.drawerBody.innerHTML = "";
      elements.drawerBody.appendChild(form);
      setDrawerEditState(true);
    }

    function updateCollaboratorRecord(collaboratorId, data) {
      return new Promise(function (resolve, reject) {
        const context = new SP.ClientContext(SITE_ABSOLUTE_URL);
        const list = context.get_web().get_lists().getByTitle("Colaboradores-IEAD");
        const item = list.getItemById(collaboratorId);
        formFieldDefinitions.forEach(function (field) {
          const value = data[field.name];
          if (value === null || value === "") {
            item.set_item(field.name, null);
          } else {
            item.set_item(field.name, value);
          }
        });
        item.update();
        context.executeQueryAsync(function () {
          resolve();
        }, function (sender, args) {
          reject(new Error(args.get_message()));
        });
      });
    }
    function openCollaboratorDrawer(collaborator) {
      const elements = directoryState.elements;
      if (!elements.drawer || !collaborator) { return; }
      directoryState.selected = collaborator;
      const fullName = [collaborator.nombre, collaborator.apellidoPaterno, collaborator.apellidoMaterno].filter(Boolean).join(" ");
      
      const rolLabel = formatRole(collaborator.rol, collaborator.nombreDeRol);

      if (elements.drawerTitle) {
        elements.drawerTitle.textContent = fullName || "Colaborador";
      }
      if (elements.drawerSubtitle) {
        elements.drawerSubtitle.textContent = rolLabel || collaborator.areaFuncional || "";
      }
      renderCollaboratorDetails(collaborator);

      elements.drawer.classList.remove("translate-x-full");
      elements.drawer.classList.add("translate-x-0");
      if (elements.drawerOverlay) {
        elements.drawerOverlay.classList.remove("opacity-0", "pointer-events-none");
        elements.drawerOverlay.classList.add("opacity-100");
      }
      document.body.classList.add("overflow-hidden");
    }

    function closeCollaboratorDrawer() {
      const elements = directoryState.elements;
      if (!elements.drawer) { return; }
      elements.drawer.classList.remove("translate-x-0");
      elements.drawer.classList.add("translate-x-full");
      if (elements.drawerOverlay) {
        elements.drawerOverlay.classList.remove("opacity-100");
        elements.drawerOverlay.classList.add("opacity-0", "pointer-events-none");
      }
      document.body.classList.remove("overflow-hidden");
      directoryState.selected = null;
      setDrawerEditState(false);
    }

    function insertCollaboratorDrawerMarkup() {
      const mount = mainContent ? mainContent.querySelector("section") : null;
      if (!mount || mount.querySelector("#collaboratorDrawer")) { return; }

      generadorElementos(mount, "div", [
        { tipo: "id", contAtt: "collaboratorDrawerOverlay" },
        { tipo: "class", contAtt: "fixed inset-0 bg-black/30 opacity-0 pointer-events-none transition-opacity duration-300 z-40" },
        { tipo: "aria-hidden", contAtt: "true" }
      ]);

      const drawer = generadorElementos(mount, "aside", [
        { tipo: "id", contAtt: "collaboratorDrawer" },
        { tipo: "class", contAtt: "fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl transform translate-x-full transition-transform duration-300 z-50 flex flex-col" },
        { tipo: "role", contAtt: "dialog" },
        { tipo: "aria-modal", contAtt: "true" },
        { tipo: "aria-labelledby", contAtt: "collaboratorDrawerTitle" }
      ]);

      const header = generadorElementos(drawer, "div", [
        { tipo: "class", contAtt: "flex items-start justify-between px-6 py-4 border-b border-gray-100" }
      ]);
      const headerInfo = generadorElementos(header, "div");
      generadorElementos(headerInfo, "p", [
        { tipo: "class", contAtt: "text-xs font-semibold text-blue-600 uppercase tracking-wide" }
      ], "Detalle del colaborador");
      generadorElementos(headerInfo, "h3", [
        { tipo: "id", contAtt: "collaboratorDrawerTitle" },
        { tipo: "class", contAtt: "text-lg font-semibold text-gray-900" }
      ], "Colaborador");
      generadorElementos(headerInfo, "p", [
        { tipo: "id", contAtt: "collaboratorDrawerSubtitle" },
        { tipo: "class", contAtt: "text-sm text-gray-500" }
      ]);
      const headerActions = generadorElementos(header, "div", [
        { tipo: "class", contAtt: "flex items-center gap-2" }
      ]);
      generadorElementos(headerActions, "button", [
        { tipo: "id", contAtt: "collaboratorDrawerEdit" },
        { tipo: "type", contAtt: "button" },
        { tipo: "class", contAtt: "rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50" }
      ], "Editar");
      generadorElementos(headerActions, "button", [
        { tipo: "id", contAtt: "collaboratorDrawerClose" },
        { tipo: "type", contAtt: "button" },
        { tipo: "class", contAtt: "rounded-full p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100" },
        { tipo: "aria-label", contAtt: "Cerrar" }
      ], "", "<svg class=\"h-5 w-5\" viewBox=\"0 0 20 20\" fill=\"currentColor\" aria-hidden=\"true\"><path fill-rule=\"evenodd\" d=\"M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z\" clip-rule=\"evenodd\" /></svg>");

      generadorElementos(drawer, "div", [
        { tipo: "id", contAtt: "collaboratorDrawerBody" },
        { tipo: "class", contAtt: "flex-1 overflow-auto px-6 py-4 space-y-4" }
      ]);
    }

    function fetchUserProfilePhoto(email) {
      if (!email) {
        return Promise.resolve({ found: false, photoUrl: "" });
      }
      const accountName = `i:0#.f|membership|${email}`;
      const encodedAccount = encodeURIComponent(accountName);
      const url = `/_api/SP.UserProfiles.PeopleManager/GetPropertiesFor(accountName=@v)?@v='${encodedAccount}'&$select=UserProfileProperties`;
      return fetch(url, {
        method: "GET",
        headers: {
          "Accept": "application/json; odata=verbose"
        }
      })
        .then(function (response) {
          if (!response.ok) {
            return { found: false, photoUrl: "" };
          }
          return response.json();
        })
        .then(function (data) {
          if (!data || data.found === false) {
            return { found: false, photoUrl: "" };
          }
          if (!data.d || !data.d.UserProfileProperties) {
            return { found: false, photoUrl: "" };
          }
          const properties = data.d.UserProfileProperties.results || [];
          let pictureUrl = "";
          for (let i = 0; i < properties.length; i++) {
            const property = properties[i];
            if (property.Key === "PictureURL" && property.Value && property.Value !== "False") {
              pictureUrl = property.Value;
              break;
            }
          }
          return { found: true, photoUrl: pictureUrl };
        })
        .catch(function () {
          return { found: false, photoUrl: "" };
        });
    }

    function enrichCollaboratorsWithPhotos(collaborators) {
      if (!collaborators || collaborators.length === 0) {
        return Promise.resolve([]);
      }
      const requests = collaborators.map(function (collaborator) {
        return fetchUserProfilePhoto(collaborator.correo)
          .then(function (photoData) {
            return Object.assign({}, collaborator, {
              userProfileFound: photoData.found,
              photoUrl: photoData.photoUrl
            });
          });
      });
      return Promise.all(requests);
    }

    function fetchCollaborators() {
      return new Promise(function (resolve, reject) {
        const context = new SP.ClientContext(SITE_ABSOLUTE_URL);
        const list = context.get_web().get_lists().getByTitle("Colaboradores-IEAD");
        const query = new SP.CamlQuery();
        query.set_viewXml("<View><Query><Where><Eq><FieldRef Name='activo' /><Value Type='Choice'>Sí</Value></Eq></Where><OrderBy><FieldRef Name='apellidoPaterno' Ascending='TRUE' /></OrderBy></Query></View>");
        const items = list.getItems(query);
        context.load(items, "Include(Id,activo,apellidoPaterno,apellidoMaterno,nombre,correo,nomina,area,areaFuncional,contrato,licencias,rol,nombreDeRol,liderInmediato,liderArea,fechaNacimiento,genero,hijos,estadoCivil,perfilDocente,ingreso,nivelDeEstudios,remoto,fechaDeIngresoTyC,fechaDeCierreDeContrato,observaciones)");
        context.executeQueryAsync(function () {
          const results = [];
          const enumerator = items.getEnumerator();
          while (enumerator.moveNext()) {
            const current = enumerator.get_current();
            results.push({
              id: current.get_id(),
              activo: current.get_item("activo") || "",
              apellidoPaterno: current.get_item("apellidoPaterno") || "",
              apellidoMaterno: current.get_item("apellidoMaterno") || "",
              nombre: current.get_item("nombre") || "",
              correo: current.get_item("correo") || "",
              nomina: current.get_item("nomina") || "",
              area: current.get_item("area") || "",
              areaFuncional: current.get_item("areaFuncional") || "",
              contrato: current.get_item("contrato") || "",
              licencias: normalizeMultiChoiceValue(current.get_item("licencias")),
              rol: current.get_item("rol") || "",
              nombreDeRol: current.get_item("nombreDeRol") || "",
              liderInmediato: current.get_item("liderInmediato") || "",
              liderArea: current.get_item("liderArea") || "",
              fechaNacimiento: current.get_item("fechaNacimiento") || "",
              genero: current.get_item("genero") || "",
              hijos: current.get_item("hijos") || "",
              estadoCivil: current.get_item("estadoCivil") || "",
              perfilDocente: current.get_item("perfilDocente") || "",
              ingreso: current.get_item("ingreso") || "",
              nivelDeEstudios: current.get_item("nivelDeEstudios") || "",
              remoto: current.get_item("remoto") || "",
              fechaDeIngresoTyC: current.get_item("fechaDeIngresoTyC") || "",
              fechaDeCierreDeContrato: current.get_item("fechaDeCierreDeContrato") || "",
              observaciones: current.get_item("observaciones") || ""
            });
          }
          resolve(results);
        }, function (sender, args) {
          reject(new Error(args.get_message()));
        });
      });
    }

    function loadOrgChartData() {
      orgChartState.isLoading = true;
      renderOrgChart([]);
      return fetchCollaborators()
        .then(function (data) {
          orgChartState.isLoading = false;
          orgChartState.leaders = data.filter(function (collaborator) {
            return isLeaderRole(collaborator.rol, collaborator.nombreDeRol);
          });
          renderOrgChart(orgChartState.leaders);
        })
        .catch(function (error) {
          orgChartState.isLoading = false;
          updateOrgChartStatus(`No se pudo cargar el organigrama: ${error.message}`, true);
        });
    }

    function initializeOrgChartView() {
      orgChartState.elements = getOrgChartElements();
      loadOrgChartData();
    }

    function loadDirectoryData() {
      directoryState.isLoading = true;
      renderCollaborators([]);
      setDirectoryStatus("Cargando colaboradores…", false);
      return fetchCollaborators()
        .then(function (data) {
          return enrichCollaboratorsWithPhotos(data);
        })
        .then(function (enriched) {
          return loadUserProfile()
            .then(function (profile) {
              const filtered = filterDirectoryForUser(enriched, profile);
              directoryState.isLoading = false;
              directoryState.all = filtered;
              directoryState.canViewPhotos = canViewDirectoryPhotos(profile);
              if (filtered.length === 0) {
                setDirectoryStatus("No hay colaboradores disponibles para tu perfil.", false);
              } else {
                setDirectoryStatus(`${filtered.length} colaborador${filtered.length === 1 ? "" : "es"} disponible${filtered.length === 1 ? "" : "s"}.`, false);
              }
              applyDirectoryFilters();
            });
        })
        .catch(function (error) {
          directoryState.isLoading = false;
          setDirectoryStatus(`No se pudo cargar el directorio: ${error.message}`, true);
        });
    }

    function bindDirectoryEvents() {
      const elements = directoryState.elements;
      if (!elements.search) { return; }

      elements.search.addEventListener("input", function (event) {
        directoryState.filters.search = event.target.value || "";
        applyDirectoryFilters();
      });
      if (elements.orden) {
        elements.orden.addEventListener("change", function (event) {
          directoryState.filters.orden = event.target.value;
          applyDirectoryFilters();
        });
      }
      elements.area.addEventListener("change", function (event) {
        directoryState.filters.area = event.target.value;
        applyDirectoryFilters();
      });
      elements.areaFuncional.addEventListener("change", function (event) {
        directoryState.filters.areaFuncional = event.target.value;
        applyDirectoryFilters();
      });
      elements.contrato.addEventListener("change", function (event) {
        directoryState.filters.contrato = event.target.value;
        updateFinContratoVisibility();
        applyDirectoryFilters();
      });
      if (elements.licencias) {
        elements.licencias.addEventListener("change", function (event) {
          directoryState.filters.licencias = event.target.value;
          applyDirectoryFilters();
        });
      }
      if (elements.finContrato) {
        elements.finContrato.addEventListener("change", function (event) {
          directoryState.filters.finContrato = event.target.value;
          applyDirectoryFilters();
        });
      }
      elements.rol.addEventListener("change", function (event) {
        directoryState.filters.rol = event.target.value;
        applyDirectoryFilters();
      });
      if (elements.cumpleanos) {
        elements.cumpleanos.addEventListener("change", function (event) {
          directoryState.filters.cumpleanos = event.target.value;
          applyDirectoryFilters();
        });
      }
      if (elements.refresh) {
        elements.refresh.addEventListener("click", function () {
          loadDirectoryData();
        });
      }
      if (elements.drawerClose) {
        elements.drawerClose.addEventListener("click", closeCollaboratorDrawer);
      }
      if (elements.drawerOverlay) {
        elements.drawerOverlay.addEventListener("click", closeCollaboratorDrawer);
      }
      if (elements.drawerEdit) {
        elements.drawerEdit.addEventListener("click", function () {
          if (!directoryState.selected) { return; }
          if (directoryState.isEditing) {
            renderCollaboratorDetails(directoryState.selected);
          } else {
            renderCollaboratorEditForm(directoryState.selected);
          }
        });
      }
    }

    function initializeDirectoryView() {
      directoryState.filters = { search: "", orden: "", area: "", areaFuncional: "", contrato: "", licencias: "", finContrato: "", rol: "", cumpleanos: "" };
      insertCollaboratorDrawerMarkup();
      directoryState.elements = getDirectoryElements();
      updateFinContratoVisibility();
      bindDirectoryEvents();
      loadDirectoryData();
    }

    function normalizeRoute(value) {
      if (!value) { return null; }
      const cleaned = value.replace(/\.aspx$/i, "").trim();
      if (!cleaned) { return null; }
      const lower = cleaned.toLowerCase();
      for (let i = 0; i < routeKeys.length; i++) {
        const key = routeKeys[i];
        if (key.toLowerCase() === lower) {
          return key;
        }
      }
      return null;
    }

    function getRouteFromLocation() {
      const url = new URL(window.location.href);
      const paramRoute = normalizeRoute(url.searchParams.get("p"));
      if (paramRoute) {
        return paramRoute;
      }

      const basePath = new URL(SITE_ABSOLUTE_URL).pathname.replace(/\/$/, "");
      const path = url.pathname.replace(/\/$/, "");

      if (path.toLowerCase() === `${basePath}`.toLowerCase() || path.toLowerCase() === `${basePath}/paginas/default.aspx`.toLowerCase()) {
        return DEFAULT_ROUTE;
      }

      const segments = path.substring(basePath.length).split("/").filter(Boolean);
      if (segments.length === 0) {
        return DEFAULT_ROUTE;
      }

      const lastSegment = segments[segments.length - 1];
      const route = normalizeRoute(lastSegment);
      return route || DEFAULT_ROUTE;
    }

    function updateHistory(route, replace) {
      const targetUrl = `${SITE_ABSOLUTE_URL}/${route}`;
      const currentUrl = window.location.origin + window.location.pathname + window.location.search + window.location.hash;
      if (currentUrl.toLowerCase() === targetUrl.toLowerCase()) {
        if (window.location.search) {
          window.history.replaceState({ route }, "", targetUrl);
        }
        return;
      }
      const method = replace ? "replaceState" : "pushState";
      window.history[method]({ route }, "", targetUrl);
    }

    function setActiveNav(route) {
      navButtons.forEach(function (button) {
        const buttonRoute = button.getAttribute("data-route");
        const isActive = buttonRoute === route;
        button.setAttribute("aria-current", isActive ? "page" : "false");
        if (isActive) {
            button.classList.add("active");
          } else {
            button.classList.remove("active");
          }
      });
    }

    function bindViewEvents(route) {
      if (route === "Tablero") {
        const dashboardButton = document.getElementById("btnOpenDashboard");
        if (dashboardButton) {
          dashboardButton.addEventListener("click", function () {
            window.open(`${SITE_ABSOLUTE_URL}/Paginas/tablero.aspx`, "_blank");
          });
        }
      } else if (route === "Directorio") {
        initializeDirectoryView();
      } else if (route === "Organigrama") {
        initializeOrgChartView();
      }
    }

    function updateUserBadge(profile) {
      if (!userName || !userRole || !userAvatar || !userInitials) { return; }
      const nombres = profile && profile.nombres ? profile.nombres : "";
      const apellidos = profile && profile.apellidos ? profile.apellidos : "";
      const displayName = [nombres, apellidos].filter(Boolean).join(" ").trim();
      const greetingName = displayName || "colaborador";
      const roleText = (profile && (profile.escuela || profile.campus)) || "Sin información";
      const initials = ((nombres || " ").charAt(0) + (apellidos || " ").charAt(0)).trim().toUpperCase() || "?";

      userName.textContent = `Hola, ${greetingName}`;
      userRole.textContent = roleText;

      if (profile && profile.PictureUserURL) {
        userAvatar.src = profile.PictureUserURL;
        userAvatar.classList.remove("hidden");
        userInitials.classList.add("hidden");
      } else {
        userAvatar.removeAttribute("src");
        userAvatar.classList.add("hidden");
        userInitials.textContent = initials;
        userInitials.classList.remove("hidden");
      }
    }

    function loadUserProfile() {
      if (!userProfilePromise) {
        userProfilePromise = consultaAPIsf()
          .then(function (profile) {
            userProfile = profile;
            updateUserBadge(profile);
            setOrganigramaNavVisibility(profile);
            return profile;
          })
          .catch(function () {
            userProfile = null;
            updateUserBadge(null);
            setOrganigramaNavVisibility(null);
            return null;
          });
      }
      return userProfilePromise;
    }

    function renderRoute(route) {
      const config = ROUTES[route] || ROUTES[DEFAULT_ROUTE];
      if (!config) { return; }

      const template = document.getElementById(config.templateId);
      if (!template) { return; }

      mainContent.innerHTML = "";
      const clone = document.importNode(template.content, true);
      mainContent.appendChild(clone);

      pageHeading.textContent = config.heading;
      pageDescription.textContent = config.description;
      breadcrumbCurrent.textContent = config.heading;
      document.title = `${config.heading} - Competencias IEAD`;
      if (lastUpdatedLabel) {
        const timestamp = new Date().toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
        lastUpdatedLabel.textContent = `Actualizado ${timestamp}`;
      }
      setActiveNav(route);
      bindViewEvents(route);
    }

    function navigate(route, options) {
      const targetRoute = ROUTES[route] ? route : DEFAULT_ROUTE;
      const skipHistory = options && options.skipHistory === true;
      const replace = options && options.replace === true;

      return getAllowedRoute(targetRoute).then(function (allowedRoute) {
        let shouldReplace = replace;
        if (allowedRoute !== targetRoute) {
          shouldReplace = true;
        }

        if (!skipHistory) {
          updateHistory(allowedRoute, shouldReplace);
        }

        renderRoute(allowedRoute);
      });
    }

    navButtons.forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        const route = button.getAttribute("data-route");
        navigate(route, { replace: false });
      });
    });

    window.addEventListener("popstate", function () {
      const route = getRouteFromLocation();
      navigate(route, { replace: true, skipHistory: true });
    });

    const initialRoute = getRouteFromLocation();
    navigate(initialRoute, { replace: true });

    loadUserProfile();

  })();

function generadorElementos(contenedor, tipo, atributos = [], texto = '', html = '') {
    const elemento = document.createElement(tipo);
  
    if (texto) {
      elemento.textContent = texto;
    }
  
    let elementoId = '';
  
    atributos.forEach(({ tipo: nombre, contAtt: valor }) => {
      if (!nombre) return;
      elemento.setAttribute(nombre, valor);
      if (nombre.toLowerCase() === 'id') {
        elementoId = valor;
    }
});

if (!elementoId) {
    const baseId = `${contenedor.id || tipo}${tipo}Id`;
    const indice = contenedor.querySelectorAll(`[id^="${baseId}"]`).length + 1;
    elementoId = `${baseId}${indice}`;
    elemento.id = elementoId;
  }

  contenedor.appendChild(elemento);

  if (html) {
    elemento.innerHTML = html;
  }

  return elemento;
}
function generadorAtributos(tipo, contAtt) {
    const atributo = document.createAttribute(tipo);
  atributo.value = contAtt;
  return atributo;
}
function consultaAPIsf() {
    return fetch('/_api/SP.UserProfiles.PeopleManager/GetMyProperties?$select=UserProfileProperties', {
      method: 'GET',
      headers: {
        'Accept': 'application/json; odata=verbose',
      },
    })
      .then((response) => response.json())
      .then((data) => {
        const properties = data.d.UserProfileProperties.results;
        const userProfile = {
          correo: '',
          nombres: '',
          apellidos: '',
          escuela: '',
          campus: '',
          PictureUserURL: '',
        };
  
        for (var i = 0; i < properties.length; i++) {
          var property = properties[i];
          if (property.Key === 'WorkEmail' && property.Value !== 'False') {
            userProfile.correo = property.Value;
            //userProfile.correo = 'lcaballero@tec.mx';
          }
          if (property.Key === 'FirstName' && property.Value !== 'False') {
            userProfile.nombres = property.Value;
            //userProfile.nombres = 'Lucía Margarita';
          }
          if (property.Key === 'LastName' && property.Value !== 'False') {
            userProfile.apellidos = property.Value;
            //userProfile.apellidos = 'Caballero Morales';
          }
          if (property.Key === 'Department' && property.Value !== 'False') {
            userProfile.escuela = property.Value;
          }
          if (property.Key === 'Office' && property.Value !== 'False') {
            userProfile.campus = property.Value;
          }
          if (property.Key === 'PictureURL' && property.Value !== 'False') {
            userProfile.PictureUserURL = property.Value;
          }
        }
  
        return userProfile;
      });
    }

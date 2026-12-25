(() => {
  const DATA = window.DEMO_DATA;
  const STORAGE_KEY = "plegado_proto_v2";

  const persisted = loadPersisted();

  const state = {
    tab: "consultar",        // consultar | guardados | aprender
    step: "p1",              // p1 | p2 | result | compare
    shapeId: "chapa",
    standardSystemId: "en_din",
    materialFamilyId: "acero_carbono",
    gradeId: "sae_1010",
    treatmentId: "auto",
    frameworkId: "normativo",
    showAdvanced: false,
    showFullTable: false,
    catalogPanelOpen: false,
    tutorialStep: 0,
    inputs: {
      // chapa
      espesor: "2,0",
      // caño / tubo
      nominalIdx: 2,
      diametroExt: "38,1",
      pared: "1,6",
      ancho: "40,0",
      alto: "20,0",
      // varilla
      diametroVarilla: "12,0",
      // comunes
      angulo: "90",
      proceso: "Plegado al aire",
      laminado: "perpendicular",
      costura: "no_def",
      elongacionPct: ""
    },
    workshopMatrixV: persisted.workshopMatrixV || "16",
    favorites: persisted.favorites || [],
    customCatalogs: persisted.customCatalogs || [],
    history: persisted.history || [
      {
        id: "seed-1",
        label: "Chapa acero · e=2,0 mm · 90°",
        meta: "DIN 6935:2011-10 (S235)",
        snapshot: {
          shapeId: "chapa",
          materialFamilyId: "acero_carbono",
          gradeId: "acero_std",
          frameworkId: "normativo",
          espesor: "2,0",
          angulo: "90",
          proceso: "Plegado al aire",
          laminado: "perpendicular"
        }
      },
      {
        id: "seed-2",
        label: "Chapa aluminio 5052 · e=3,0 mm · 90°",
        meta: "EN 485-2 / tabla 5052-H32",
        snapshot: {
          shapeId: "chapa",
          materialFamilyId: "aluminio",
          gradeId: "al_5052",
          frameworkId: "normativo",
          espesor: "3,0",
          angulo: "90",
          proceso: "Plegado al aire",
          laminado: "perpendicular"
        }
      },
      {
        id: "seed-3",
        label: "Tubo red. inox · Ø38,1×1,6 mm · 90°",
        meta: "ASME B31.3 / ISO 15590 (ref.)",
        snapshot: {
          shapeId: "tubo_redondo",
          materialFamilyId: "acero_inox",
          gradeId: "inox_304",
          frameworkId: "normativo",
          diametroExt: "38,1",
          pared: "1,6",
          angulo: "90",
          proceso: "Curvado por arrastre"
        }
      }
    ],
    ownTrials: persisted.ownTrials || []
  };

  const els = {
    topbar: document.getElementById("topbar"),
    body: document.getElementById("screen-body"),
    footer: document.getElementById("sticky-footer"),
    tabbar: document.getElementById("tabbar"),
    backdrop: document.getElementById("sheet-backdrop"),
    sheetTitle: document.getElementById("sheet-title"),
    sheetContent: document.getElementById("sheet-content"),
    sheetClose: document.getElementById("sheet-close"),
    toast: document.getElementById("toast")
  };

  function loadPersisted() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function savePersisted() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          favorites: state.favorites,
          history: state.history.slice(0, 12),
          ownTrials: state.ownTrials,
          customCatalogs: state.customCatalogs,
          workshopMatrixV: state.workshopMatrixV
        })
      );
    } catch {
      // Sin almacenamiento disponible
    }
  }

  let toastTimer;
  function showToast(msg) {
    clearTimeout(toastTimer);
    els.toast.textContent = msg;
    els.toast.hidden = false;
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function getAllFrameworks() {
    const catalogFrameworks = state.customCatalogs.map((cat) => ({
      id: cat.id,
      label: cat.name,
      badge: "CATÁLOGO",
      isCatalog: true,
      catalog: cat,
      basedOn: `Archivo cargado: ${cat.fileName} (${cat.extractionMethod}).`,
      purpose: `Contexto propio generado a partir del catálogo de fabricante (${cat.materialLabel}).`,
      limit: "Válido solo para los espesores/productos incluidos en el archivo revisado."
    }));
    return [...DATA.frameworks, ...catalogFrameworks];
  }

  function getShape() {
    return DATA.shapes.find((s) => s.id === state.shapeId) || DATA.shapes[0];
  }

  function getMaterialFamily() {
    return DATA.materials.find((m) => m.id === state.materialFamilyId) || DATA.materials[0];
  }

  function getGrade() {
    const fam = getMaterialFamily();
    return fam.grades.find((g) => g.id === state.gradeId) || fam.grades[0];
  }

  function getFramework(id = state.frameworkId) {
    const all = getAllFrameworks();
    return all.find((f) => f.id === id) || DATA.frameworks[0];
  }

  function parseDecimal(raw) {
    if (raw == null) return NaN;
    const cleaned = String(raw).trim().replace(/\s+/g, "").replace(",", ".");
    if (cleaned === "") return NaN;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  }

  function fmtNum(n, dec = 1) {
    if (!Number.isFinite(n)) return "—";
    return n.toFixed(dec).replace(".", ",");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getStandardSystem(id = state.standardSystemId) {
    return DATA.standardSystems.find((s) => s.id === id) || DATA.standardSystems[0];
  }

  function getTreatment(id = state.treatmentId) {
    return DATA.treatments.find((t) => t.id === id) || DATA.treatments[0];
  }

  function getRegionalStdLabel(famId) {
    const sys = getStandardSystem();
    return (sys.mapLabel && sys.mapLabel[famId]) || sys.short;
  }

  function getEffectiveElongation() {
    const custom = parseDecimal(state.inputs.elongacionPct);
    if (Number.isFinite(custom) && custom > 0 && custom < 100) {
      return { value: custom / 100, source: "ingresada manualmente" };
    }
    const grade = getGrade();
    const tr = getTreatment();
    return {
      value: Math.max(0.02, Math.min(0.6, grade.demoElong * tr.elongMult)),
      source: tr.id === "auto" ? "referencia del grado" : `ref. grado ajustada a ${tr.label}`
    };
  }

  function buildGradeOptgroups(mat, selectedId) {
    const groups = new Map();
    for (const g of mat.grades) {
      const grp = g.group || "General";
      if (!groups.has(grp)) groups.set(grp, []);
      groups.get(grp).push(g);
    }
    return Array.from(groups.entries())
      .map(
        ([grp, list]) => `
        <optgroup label="${escapeHtml(grp)}">
          ${list.map((g) => `<option value="${g.id}" ${g.id === selectedId ? "selected" : ""}>${escapeHtml(g.label)}</option>`).join("")}
        </optgroup>`
      )
      .join("");
  }

  function getActiveDimensionsSummary() {
    const shape = getShape();
    if (shape.id === "chapa") return `e=${state.inputs.espesor} mm · ${state.inputs.angulo}°`;
    if (shape.id === "cano") {
      const opt = shape.nominalOptions[state.inputs.nominalIdx] || shape.nominalOptions[0];
      return `${opt.label.split(" — ")[0]} · t=${state.inputs.pared} mm · ${state.inputs.angulo}°`;
    }
    if (shape.id === "tubo_redondo") {
      return `Ø${state.inputs.diametroExt}×${state.inputs.pared} mm · ${state.inputs.angulo}°`;
    }
    if (shape.id === "tubo_rect") {
      return `${state.inputs.ancho}×${state.inputs.alto}×${state.inputs.pared} mm · ${state.inputs.angulo}°`;
    }
    return `Ø${state.inputs.diametroVarilla} mm · ${state.inputs.angulo}°`;
  }

  /* ===================== LOOKUP EN TABLAS ===================== */
  function findRowIndex(rows, value) {
    if (!rows || !rows.length) return -1;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const matchLow = i === 0 ? value >= r.min : value > r.min;
      if (matchLow && value <= r.max) return i;
    }
    return -1;
  }

  /* ===================== VALIDACIÓN (P3) ===================== */
  function validateInputs() {
    const shape = getShape();
    const errors = {};
    let quickFix = null;

    const ang = parseDecimal(state.inputs.angulo);
    if (!Number.isFinite(ang) || ang <= 0 || ang > 180) {
      errors.angulo = "Ingresá un ángulo válido entre 1° y 180°.";
    }

    if (shape.id === "chapa") {
      const e = parseDecimal(state.inputs.espesor);
      if (!Number.isFinite(e) || e <= 0) {
        errors.espesor = "Ingresá un espesor mayor que 0 mm.";
      } else if (e > 120) {
        errors.espesor = "Espesor fuera del límite físico habitual de plegado en frío (máx. 120 mm).";
      }
    } else if (shape.id === "tubo_redondo" || shape.id === "cano") {
      const d =
        shape.id === "cano"
          ? (shape.nominalOptions[state.inputs.nominalIdx] || shape.nominalOptions[0]).d
          : parseDecimal(state.inputs.diametroExt);
      const t = parseDecimal(state.inputs.pared);

      if (shape.id === "tubo_redondo" && (!Number.isFinite(d) || d <= 0)) {
        errors.diametroExt = "Ingresá un diámetro exterior mayor que 0 mm.";
      }
      if (!Number.isFinite(t) || t <= 0) {
        errors.pared = "Ingresá un espesor de pared mayor que 0 mm.";
      } else if (Number.isFinite(d) && t >= d / 2) {
        errors.pared = `La pared (${fmtNum(t)} mm) no puede ser igual o mayor que la mitad del diámetro (${fmtNum(d / 2)} mm). Si es maciza, elegí "Varilla".`;
        quickFix = {
          label: "Cambiar a Varilla maciza",
          apply: () => {
            state.shapeId = "varilla";
            state.inputs.diametroVarilla = fmtNum(d);
            state.inputs.proceso = "Curvado por arrastre";
            render();
            showToast("Cambiado a Varilla maciza");
          }
        };
      }
    } else if (shape.id === "tubo_rect") {
      const a = parseDecimal(state.inputs.ancho);
      const b = parseDecimal(state.inputs.alto);
      const t = parseDecimal(state.inputs.pared);
      if (!Number.isFinite(a) || a <= 0) errors.ancho = "Ingresá un lado A mayor que 0 mm.";
      if (!Number.isFinite(b) || b <= 0) errors.alto = "Ingresá un lado B mayor que 0 mm.";
      if (!Number.isFinite(t) || t <= 0) {
        errors.pared = "Ingresá un espesor de pared mayor que 0 mm.";
      } else if (Number.isFinite(a) && Number.isFinite(b) && t >= Math.min(a, b) / 2) {
        errors.pared = `La pared (${fmtNum(t)} mm) es igual o mayor que la mitad del lado menor (${fmtNum(Math.min(a, b) / 2)} mm). Revisá las medidas.`;
      }
    } else if (shape.id === "varilla") {
      const d = parseDecimal(state.inputs.diametroVarilla);
      if (!Number.isFinite(d) || d <= 0) {
        errors.diametroVarilla = "Ingresá un diámetro mayor que 0 mm.";
      }
    }

    if (state.inputs.elongacionPct.trim() !== "") {
      const el = parseDecimal(state.inputs.elongacionPct);
      if (!Number.isFinite(el) || el <= 0 || el >= 100) {
        errors.elongacionPct = "La elongación A debe ser un porcentaje entre 0,1 y 99.";
      }
    }

    return { valid: Object.keys(errors).length === 0, errors, quickFix };
  }

  /* ===================== MOTOR DE RESOLUCIÓN ===================== */
  function resolveForFramework(frameworkId) {
    const shape = getShape();
    const mat = getMaterialFamily();
    const grade = getGrade();
    const fw = getFramework(frameworkId);
    const elong = getEffectiveElongation();
    const ang = parseDecimal(state.inputs.angulo) || 90;
    const isSheet = shape.id === "chapa";

    let refSize = 0;
    let wall = 0;
    if (isSheet) {
      refSize = parseDecimal(state.inputs.espesor) || 2;
    } else if (shape.id === "cano") {
      refSize = (shape.nominalOptions[state.inputs.nominalIdx] || shape.nominalOptions[0]).d;
      wall = parseDecimal(state.inputs.pared) || 3;
    } else if (shape.id === "tubo_redondo") {
      refSize = parseDecimal(state.inputs.diametroExt) || 38.1;
      wall = parseDecimal(state.inputs.pared) || 1.6;
    } else if (shape.id === "tubo_rect") {
      const a = parseDecimal(state.inputs.ancho) || 40;
      const b = parseDecimal(state.inputs.alto) || 20;
      refSize = Math.max(a, b);
      wall = parseDecimal(state.inputs.pared) || 2;
    } else {
      refSize = parseDecimal(state.inputs.diametroVarilla) || 12;
    }

    const base = {
      framework: fw,
      status: "ok",
      statusLabel: "[✓] Dentro del rango",
      statusNote: "",
      primaryLabel: isSheet ? "Radio interior mínimo (Ri)" : "Radio mínimo al eje (CLR)",
      primaryValue: null,
      primaryFormulaTag: "",
      sourceTitle: "",
      sourceStatus: "Referencia técnica — cotejar edición oficial antes de producción",
      ruleText: "",
      rangeText: "",
      rangeCheck: "",
      limitations: [fw.limit],
      extras: [],
      advancedSections: [],
      risks: null,
      tableInfo: null,
      matchedRowIndex: -1
    };

    /* ---------- 1. CATÁLOGO DE FABRICANTE CARGADO POR EL USUARIO ---------- */
    if (fw.isCatalog && fw.catalog) {
      const cat = fw.catalog;
      if (!isSheet && cat.kind === "sheet") {
        return {
          ...base,
          status: "empty",
          statusLabel: "[Ø] Sin datos para esta forma",
          statusNote: `El catálogo "${cat.name}" contiene tablas para chapa metálica (${cat.minLimit}–${cat.maxLimit} mm), no para ${shape.name.toLowerCase()}.`,
          sourceTitle: `${cat.name} (${cat.fileName})`,
          sourceStatus: cat.extractionMethod,
          ruleText: "Forma fuera del alcance del catálogo cargado.",
          rangeText: `Solo chapa · ${fmtNum(cat.minLimit)}–${fmtNum(cat.maxLimit)} mm`,
          rangeCheck: "No se mezclan datos con otros marcos."
        };
      }
      const idx = findRowIndex(cat.rows, refSize);
      if (idx === -1) {
        return {
          ...base,
          status: "warn",
          statusLabel: "[!] Fuera de rango del catálogo",
          statusNote: `El catálogo "${cat.name}" (${cat.fileName}) tabula entre ${fmtNum(cat.minLimit)} mm y ${fmtNum(cat.maxLimit)} mm. Tu espesor (${fmtNum(refSize)} mm) está fuera de esa tabla y no se extrapola.`,
          sourceTitle: `${cat.name} (${cat.fileName})`,
          sourceStatus: cat.extractionMethod,
          ruleText: "Sin fila coincidente en el catálogo cargado.",
          rangeText: `e = ${fmtNum(cat.minLimit)} – ${fmtNum(cat.maxLimit)} mm`,
          rangeCheck: `Tu dato: ${fmtNum(refSize)} mm → Fuera del catálogo`,
          tableInfo: cat,
          matchedRowIndex: -1
        };
      }
      const row = cat.rows[idx];
      const usePar = state.inputs.laminado === "paralelo";
      const val = usePar ? row.rPar : row.rPerp;
      return buildSuccessPayload(
        {
          ...base,
          status: "ok",
          statusLabel: "[✓] Cubierto por catálogo",
          statusNote: `Valor extraído del contexto "${cat.name}" (${cat.fileName}) para el tramo ${fmtNum(row.min)}–${fmtNum(row.max)} mm.`,
          primaryValue: val,
          primaryFormulaTag: usePar ? "catálogo (∥)" : "catálogo (⊥)",
          sourceTitle: `${cat.name} · ${cat.fileName}`,
          sourceStatus: cat.extractionMethod,
          ruleText: `Fila ${fmtNum(row.min)}–${fmtNum(row.max)} mm → Ri ⊥ = ${fmtNum(row.rPerp)} mm · Ri ∥ = ${fmtNum(row.rPar)} mm · V = ${fmtNum(row.vRef, 0)} mm`,
          rangeText: `e = ${fmtNum(cat.minLimit)} – ${fmtNum(cat.maxLimit)} mm`,
          rangeCheck: `Tu espesor: ${fmtNum(refSize)} mm → Fila ${idx + 1} de ${cat.rows.length}`,
          tableInfo: cat,
          matchedRowIndex: idx
        },
        { shape, refSize, wall, ang, val, mat, isSheet, vOverride: row.vRef }
      );
    }

    /* ---------- 2. ENSAYO PROPIO ---------- */
    if (frameworkId === "propio") {
      const trial = state.ownTrials.find(
        (tr) => tr.shapeId === shape.id && tr.materialFamilyId === mat.id
      );
      if (!trial) {
        return {
          ...base,
          status: "empty",
          statusLabel: "[Ø] Sin datos",
          statusNote:
            "Todavía no registraste ensayos propios para esta forma y familia de material. No se completa el hueco mezclando otro marco.",
          sourceTitle: "Registro de taller del usuario",
          sourceStatus: "Almacenamiento local del dispositivo",
          ruleText: "Sin ensayos registrados.",
          rangeText: "N/A",
          rangeCheck: "Cargá una prueba real para activar este marco."
        };
      }
      const val = parseDecimal(trial.radius);
      return buildSuccessPayload(
        {
          ...base,
          status: "ok",
          statusLabel: "[✓] Ensayo propio registrado",
          statusNote: `Registrado en tu taller el ${trial.date} (${trial.tool || "herramienta sin detallar"}).`,
          primaryValue: val,
          primaryFormulaTag: "medido",
          sourceTitle: `Ensayo propio · ${trial.date}`,
          sourceStatus: "Dato medido y cargado por el usuario",
          ruleText: `Valor registrado: ${fmtNum(val)} mm (${trial.notes || "sin observaciones"}).`,
          rangeText: `Aplicable a ${mat.family} y misma herramienta.`,
          rangeCheck: "Referencia directa de taller"
        },
        { shape, refSize, wall, ang, val, mat, isSheet }
      );
    }

    /* ---------- 3. PROVEEDOR ---------- */
    if (frameworkId === "proveedor") {
      if (state.customCatalogs.length > 0 && isSheet) {
        const firstCat = state.customCatalogs[0];
        const idx = findRowIndex(firstCat.rows, refSize);
        if (idx !== -1) {
          const row = firstCat.rows[idx];
          const val = state.inputs.laminado === "paralelo" ? row.rPar : row.rPerp;
          return buildSuccessPayload(
            {
              ...base,
              status: "ok",
              statusLabel: "[✓] Según catálogo cargado",
              statusNote: `Tomado de "${firstCat.name}". También podés elegirlo directamente como contexto independiente.`,
              primaryValue: val,
              primaryFormulaTag: "ficha",
              sourceTitle: `${firstCat.name} (${firstCat.fileName})`,
              sourceStatus: firstCat.extractionMethod,
              ruleText: `Tramo ${fmtNum(row.min)}–${fmtNum(row.max)} mm → Ri = ${fmtNum(val)} mm`,
              rangeText: `${fmtNum(firstCat.minLimit)} – ${fmtNum(firstCat.maxLimit)} mm`,
              rangeCheck: `Tu espesor: ${fmtNum(refSize)} mm → Dentro`,
              tableInfo: firstCat,
              matchedRowIndex: idx
            },
            { shape, refSize, wall, ang, val, mat, isSheet, vOverride: row.vRef }
          );
        }
      }
      return {
        ...base,
        status: "empty",
        statusLabel: "[Ø] Sin datos de proveedor",
        statusNote:
          "No hay ficha técnica de proveedor asignada para esta aleación y medida. Cargá un catálogo desde Inicio o seleccioná otro marco manualmente.",
        sourceTitle: "Catálogo de fichas de proveedor",
        sourceStatus: "Sin archivo cargado para esta combinación",
        ruleText: "Sin registro coincidente.",
        rangeText: "N/A",
        rangeCheck: "No se mezcla automáticamente con Normativo ni Taller."
      };
    }

    /* ---------- 4. HERRAMIENTA / MÁQUINA ---------- */
    if (frameworkId === "herramienta") {
      const matV = parseDecimal(state.workshopMatrixV) || 16;
      if (isSheet) {
        const estRi = matV * 0.16;
        const ratio = matV / refSize;
        const out = ratio < 5 || ratio > 14;
        return buildSuccessPayload(
          {
            ...base,
            status: out ? "warn" : "est",
            statusLabel: out ? "[!] Fuera de rango de matriz" : "[~] Según matriz de Mi taller",
            statusNote: out
              ? `La matriz V=${fmtNum(matV, 0)} mm de Mi taller tiene relación V/e=${fmtNum(ratio)} para e=${fmtNum(refSize)} mm (rango recomendado de plegado al aire: V/e ≈ 5–14).`
              : `Estimación de radio libre con apertura V=${fmtNum(matV, 0)} mm configurada en Mi taller (V/e=${fmtNum(ratio)}).`,
            primaryValue: estRi,
            primaryFormulaTag: `V=${fmtNum(matV, 0)} mm`,
            sourceTitle: "Configuración de Mi taller (local)",
            sourceStatus: "Geometría de herramental del usuario",
            ruleText: `Ri libre ≈ 0,16 · V = 0,16 · ${fmtNum(matV, 0)} mm = ${fmtNum(estRi)} mm`,
            rangeText: "Relación V/e recomendada: 5 a 14",
            rangeCheck: `Tu relación V/e = ${fmtNum(ratio)} → ${out ? "Fuera" : "Dentro"}`,
            limitations: ["Cambiar la matriz en Guardados → Mi taller recalcula este valor."]
          },
          { shape, refSize, wall, ang, val: estRi, mat, isSheet, vOverride: matV }
        );
      } else {
        const val = refSize * 3.0;
        return buildSuccessPayload(
          {
            ...base,
            status: "est",
            statusLabel: "[~] Dado estándar de taller",
            statusNote: "Estimación con dado nominal 3·D (confirmar contra el juego de dados real del taller).",
            primaryValue: val,
            primaryFormulaTag: "dado 3·D",
            sourceTitle: "Herramental de curvadora (Mi taller)",
            sourceStatus: "Referencia configurable",
            ruleText: `CLR = 3,0 · ${fmtNum(refSize)} mm = ${fmtNum(val)} mm`,
            rangeText: "Según capacidad de la curvadora",
            rangeCheck: `Tu medida: ${fmtNum(refSize)} mm`
          },
          { shape, refSize, wall, ang, val, mat, isSheet }
        );
      }
    }

    /* ---------- 5. CÁLCULO TEÓRICO ---------- */
    if (frameworkId === "teorico") {
      const A = elong.value;
      if (isSheet) {
        const val = Math.max((refSize / 2) * (1 / A - 1), refSize * 0.2);
        return buildSuccessPayload(
          {
            ...base,
            status: "est",
            statusLabel: "[~] Estimado (modelo teórico)",
            statusNote: `Calculado con elongación A=${fmtNum(A * 100, 0)}% (${elong.source}). No reemplaza tabla normativa ni ensayo.`,
            primaryValue: val,
            primaryFormulaTag: "Ri ≈ (e/2)·(1/A − 1)",
            sourceTitle: "Modelo analítico de deformación en fibra exterior",
            sourceStatus: "Ecuación preliminar (sección 8 del contexto)",
            ruleText: `Ri mín ≈ (${fmtNum(refSize)}/2) · (1/${fmtNum(A, 2)} − 1) = ${fmtNum(val)} mm`,
            rangeText: "Hipótesis de deformación uniaxial ideal",
            rangeCheck: `Elongación aplicada: A = ${fmtNum(A * 100, 0)}%`,
            limitations: [
              "No reemplaza una tabla normativa ni el ensayo de plegado.",
              "No considera endurecimiento local, laminado ni fricción en la matriz."
            ]
          },
          { shape, refSize, wall, ang, val, mat, isSheet }
        );
      } else {
        const val = refSize / (2 * A);
        return buildSuccessPayload(
          {
            ...base,
            status: "est",
            statusLabel: "[~] Estimado (modelo teórico)",
            statusNote: `Calculado con elongación A=${fmtNum(A * 100, 0)}% (${elong.source}). No predice arrugas ni ovalado.`,
            primaryValue: val,
            primaryFormulaTag: "CLR ≈ D / (2·A)",
            sourceTitle: "Modelo analítico de curvado de fibra exterior",
            sourceStatus: "Ecuación preliminar (sección 8 del contexto)",
            ruleText: `CLR mín ≈ ${fmtNum(refSize)} / (2 · ${fmtNum(A, 2)}) = ${fmtNum(val)} mm`,
            rangeText: "Aproximación geométrica teórica",
            rangeCheck: `Elongación aplicada: A = ${fmtNum(A * 100, 0)}%`,
            limitations: [
              "No evalúa colapso, ovalado ni pandeo de pared fina.",
              "En varilla maciza y tubo rectangular es orientativo."
            ]
          },
          { shape, refSize, wall, ang, val, mat, isSheet }
        );
      }
    }

    /* ---------- 6. REGLA DE TALLER ---------- */
    if (frameworkId === "taller") {
      if (isSheet) {
        const k = mat.id === "aluminio" ? (grade.id === "al_6061" ? 3.5 : 1.2) : mat.id === "acero_inox" ? 1.5 : 1.0;
        const val = refSize * k;
        return buildSuccessPayload(
          {
            ...base,
            status: "est",
            statusLabel: "[~] Estimado (regla de taller)",
            statusNote: "Heurística rápida para anteproyecto. Validar con tabla normativa o ensayo antes de fabricar.",
            primaryValue: val,
            primaryFormulaTag: `≈ ${fmtNum(k)} · e`,
            sourceTitle: "Regla empírica de taller",
            sourceStatus: "Heurística general de anteproyecto",
            ruleText: `Ri ≈ ${fmtNum(k)} · ${fmtNum(refSize)} mm = ${fmtNum(val)} mm`,
            rangeText: "Uso orientativo general",
            rangeCheck: "Sin distinción fina por espesor ni ángulo"
          },
          { shape, refSize, wall, ang, val, mat, isSheet }
        );
      } else {
        const k = shape.id === "varilla" ? 2.5 : 3.0;
        const val = refSize * k;
        return buildSuccessPayload(
          {
            ...base,
            status: "est",
            statusLabel: "[~] Estimado (regla de taller)",
            statusNote: "Heurística típica de taller (CLR = k·D) para anteproyecto.",
            primaryValue: val,
            primaryFormulaTag: `≈ ${fmtNum(k)} · D`,
            sourceTitle: "Regla empírica de taller",
            sourceStatus: "Heurística general de anteproyecto",
            ruleText: `CLR ≈ ${fmtNum(k)} · ${fmtNum(refSize)} mm = ${fmtNum(val)} mm`,
            rangeText: "Uso orientativo general",
            rangeCheck: "Verificar ovalado y capacidad de curvadora"
          },
          { shape, refSize, wall, ang, val, mat, isSheet }
        );
      }
    }

    /* ---------- 7. NORMATIVO (TABLAS GLOBALES POR REGIÓN + TRATAMIENTO) ---------- */
    const sys = getStandardSystem();
    const tr = getTreatment();
    if (isSheet) {
      const regLabel = getRegionalStdLabel(mat.id);
      const tbl = DATA.standardTables.makeSheetTable(mat.id, grade, tr.mult);
      tbl.source = `${regLabel} · ${grade.label}${tr.id !== "auto" ? " · " + tr.id : ""}`;
      let idx = findRowIndex(tbl.rows, refSize);

      if (idx === -1) {
        return {
          ...base,
          status: "warn",
          statusLabel: "[!] Fuera de rango normativo",
          statusNote: `Según ${tbl.source} (${tbl.tableCode}), el rango tabulado cubre ${fmtNum(tbl.minLimit)}–${fmtNum(tbl.maxLimit)} mm. Tu espesor (${fmtNum(refSize)} mm) está fuera de tabla; no se permite extrapolar como valor normativo.`,
          sourceTitle: `${tbl.source} · ${tbl.tableCode}`,
          sourceStatus: tbl.status,
          ruleText: `Rango cubierto: ${fmtNum(tbl.minLimit)} mm ≤ e ≤ ${fmtNum(tbl.maxLimit)} mm.`,
          rangeText: `e = ${fmtNum(tbl.minLimit)} – ${fmtNum(tbl.maxLimit)} mm`,
          rangeCheck: `Tu espesor: ${fmtNum(refSize)} mm → FUERA de tabla`,
          limitations: [tbl.noteAngle, tr.warning || null, "Verificar si existe una norma regional o ficha específica para este espesor."].filter(Boolean),
          tableInfo: tbl,
          matchedRowIndex: -1
        };
      }

      let angleBumped = false;
      if (ang > 120 && idx < tbl.rows.length - 1) {
        idx = idx + 1;
        angleBumped = true;
      }

      const row = tbl.rows[idx];
      const usePar = state.inputs.laminado === "paralelo";
      const val = usePar ? row.rPar : row.rPerp;
      const lamNote =
        state.inputs.laminado === "no_def"
          ? "Dirección de laminado no indicada: se muestra el valor transversal (⊥). Si se pliega paralelo (∥), usar " + fmtNum(row.rPar) + " mm."
          : `Dirección indicada: ${usePar ? "paralelo (∥)" : "perpendicular (⊥)"} al laminado.`;

      return buildSuccessPayload(
        {
          ...base,
          status: tr.warning ? "est" : "ok",
          statusLabel: tr.warning ? `[!] En rango con precaución (${tr.id})` : "[✓] Dentro del rango tabulado",
          statusNote: `${regLabel} · ${tr.id !== "auto" ? tr.label + " · " : ""}tramo ${fmtNum(row.min)}–${fmtNum(row.max)} mm.${angleBumped ? " (Se subió un escalón de la serie porque α > 120°)." : ""}${tr.warning ? " " + tr.warning : ""}`,
          primaryValue: val,
          primaryFormulaTag: usePar ? "tabla (∥)" : "tabla (⊥)",
          sourceTitle: `${tbl.source} · ${tbl.tableCode}`,
          sourceStatus: `${sys.label} — ${tbl.status}`,
          ruleText: `Tramo e=${fmtNum(row.min)}–${fmtNum(row.max)} mm → Ri ⊥=${fmtNum(row.rPerp)} mm · Ri ∥=${fmtNum(row.rPar)} mm · V ref.=${fmtNum(row.vRef, 0)} mm`,
          rangeText: `e = ${fmtNum(tbl.minLimit)} – ${fmtNum(tbl.maxLimit)} mm (${tbl.rows.length} escalones tabulados)`,
          rangeCheck: `Tu espesor: ${fmtNum(refSize)} mm → Dentro (fila ${idx + 1}/${tbl.rows.length})`,
          limitations: [tbl.noteAngle, lamNote, tr.warning || null, "Cotejar siempre la edición oficial vigente antes de liberar producción."].filter(Boolean),
          tableInfo: tbl,
          matchedRowIndex: idx
        },
        { shape, refSize, wall, ang, val, mat, isSheet, vOverride: row.vRef }
      );
    } else {
      const regTubLabel = getRegionalStdLabel("tubular");
      const tbl = { ...DATA.standardTables.tubular, source: `${regTubLabel} (criterio general)` };
      const idx = findRowIndex(tbl.rows, refSize);
      if (idx === -1) {
        return {
          ...base,
          status: "warn",
          statusLabel: "[!] Fuera de rango tabulado",
          statusNote: `La tabla de referencia ${tbl.source} cubre ${fmtNum(tbl.minLimit)}–${fmtNum(tbl.maxLimit)} mm. Tu diámetro (${fmtNum(refSize)} mm) está fuera del rango cargado.`,
          sourceTitle: `${tbl.source} · ${tbl.tableCode}`,
          sourceStatus: tbl.status,
          ruleText: `Rango cubierto: ${fmtNum(tbl.minLimit)} mm ≤ D ≤ ${fmtNum(tbl.maxLimit)} mm.`,
          rangeText: `D = ${fmtNum(tbl.minLimit)} – ${fmtNum(tbl.maxLimit)} mm`,
          rangeCheck: `Tu diámetro: ${fmtNum(refSize)} mm → FUERA de tabla`,
          tableInfo: tbl,
          matchedRowIndex: -1
        };
      }
      const row = tbl.rows[idx];
      const useMandrel = state.inputs.proceso === "Con mandril";
      const k = (useMandrel ? row.clrTight : row.clrStd) * (tr.id === "QT" || tr.id === "T6" ? 1.45 : tr.id === "O" ? 0.9 : 1.0);
      const val = refSize * k;
      return buildSuccessPayload(
        {
          ...base,
          status: tr.warning ? "est" : "ok",
          statusLabel: tr.warning ? `[!] En rango con precaución (${tr.id})` : "[✓] Dentro del rango tabulado",
          statusNote: `${tbl.source} · tramo D=${fmtNum(row.min)}–${fmtNum(row.max)} mm (${useMandrel ? "con mandril" : "estándar sin mandril"}).`,
          primaryValue: val,
          primaryFormulaTag: `${fmtNum(k)} · D`,
          sourceTitle: `${tbl.source} · ${tbl.tableCode}`,
          sourceStatus: `${sys.label} — ${tbl.status}`,
          ruleText: `CLR = ${fmtNum(k)} · D = ${fmtNum(k)} · ${fmtNum(refSize)} mm = ${fmtNum(val)} mm`,
          rangeText: `D = ${fmtNum(tbl.minLimit)} – ${fmtNum(tbl.maxLimit)} mm`,
          rangeCheck: `Tu diámetro: ${fmtNum(refSize)} mm → Fila ${idx + 1}/${tbl.rows.length}`,
          limitations: [tbl.noteAngle, tr.warning || null].filter(Boolean),
          tableInfo: tbl,
          matchedRowIndex: idx
        },
        { shape, refSize, wall, ang, val, mat, isSheet }
      );
    }
  }

  function buildSuccessPayload(payload, ctx) {
    const { shape, refSize, wall, ang, val, mat, isSheet, vOverride } = ctx;
    if (isSheet) {
      const kFactor = mat.id === "aluminio" ? 0.38 : 0.42;
      const ba = ((Math.PI * ang) / 180) * (val + kFactor * refSize);
      const spring = mat.id === "acero_inox" ? 3.5 : mat.id === "aluminio" ? 2.5 : 1.5;
      const vSug = vOverride || Math.round(refSize * 8);
      payload.extras = [
        ["Ala mínima orientativa", `${fmtNum(vSug * 0.7)} mm`],
        ["Agujero / ranura al pliegue", `${fmtNum(refSize * 3 + val)} mm`],
        ["Distancia entre pliegues", `${fmtNum(refSize * 6)} mm`],
        ["Alivio de esquina", `${fmtNum(refSize * 1.5)} mm`]
      ];
      payload.advancedSections = [
        {
          title: "Desarrollo plano (cálculo base)",
          rows: [
            ["Factor K de referencia", fmtNum(kFactor, 2)],
            ["Compensación de curva (BA)", `${fmtNum(ba)} mm`],
            ["Ángulo considerado", `${fmtNum(ang, 0)}°`]
          ]
        },
        {
          title: "Matriz, fuerza y recuperación",
          rows: [
            ["Apertura de matriz (V)", `${fmtNum(vSug, 0)} mm`],
            ["Recuperación elástica orientativa", `${fmtNum(spring)}°`],
            ["Fuerza de plegado", "Depende del largo y Rm"]
          ]
        }
      ];
    } else {
      const rad = (ang * Math.PI) / 180;
      const arc = val * rad;
      const straightBetween = refSize * 2.0;
      const straightEnd = refSize * 2.5;
      const ratioDT = wall > 0 ? refSize / wall : 0;
      const ratioRD = val / refSize;

      payload.extras = [
        ["Tramo recto entre curvas", `${fmtNum(straightBetween)} mm`],
        ["Tramo recto en extremos", `${fmtNum(straightEnd)} mm`],
        ["Arco desarrollado", `${fmtNum(arc)} mm`],
        ["Recuperación elástica orientativa", `${fmtNum(ang * 0.04)}°`]
      ];

      if (shape.id !== "varilla") {
        const ovalHigh = ratioDT > 20 || ratioRD < 2.2;
        const wrinkleHigh = ratioDT > 22 && ratioRD < 2.5;
        const crackHigh = ratioRD < 1.8;
        payload.risks = [
          {
            label: "Ovalado",
            level: ovalHigh ? "Alto" : ratioRD < 3 ? "Medio" : "Bajo",
            cls: ovalHigh ? "risk-high" : ratioRD < 3 ? "risk-mid" : "risk-low",
            icon: ovalHigh ? "[!]" : ratioRD < 3 ? "[~]" : "[✓]"
          },
          {
            label: "Arrugas",
            level: wrinkleHigh ? "Alto" : ratioDT > 16 ? "Medio" : "Bajo",
            cls: wrinkleHigh ? "risk-high" : ratioDT > 16 ? "risk-mid" : "risk-low",
            icon: wrinkleHigh ? "[!]" : ratioDT > 16 ? "[~]" : "[✓]"
          },
          {
            label: "Rotura",
            level: crackHigh ? "Alto" : ratioRD < 2.4 ? "Medio" : "Bajo",
            cls: crackHigh ? "risk-high" : ratioRD < 2.4 ? "risk-mid" : "risk-low",
            icon: crackHigh ? "[!]" : ratioRD < 2.4 ? "[~]" : "[✓]"
          },
          {
            label: "Mandril",
            level: ovalHigh || wrinkleHigh ? "Recomendado" : "Opcional",
            cls: ovalHigh || wrinkleHigh ? "risk-mid" : "risk-low",
            icon: ovalHigh || wrinkleHigh ? "[!]" : "[✓]"
          }
        ];
      }
    }
    return payload;
  }

  /* ===================== SVG ESQUEMAS ===================== */
  function shapeIconSVG(id, size = 34) {
    if (id === "chapa") {
      return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 27 L16 13 L34 13 L24 27 Z"></path>
        <path d="M6 27 L6 31 L24 31 L34 17 L34 13"></path>
      </svg>`;
    }
    if (id === "cano") {
      return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
        <circle cx="20" cy="20" r="13"></circle>
        <circle cx="20" cy="20" r="7.5"></circle>
        <line x1="2" y1="20" x2="7" y2="20" stroke-width="2"></line>
        <line x1="33" y1="20" x2="38" y2="20" stroke-width="2"></line>
      </svg>`;
    }
    if (id === "tubo_redondo") {
      return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
        <circle cx="20" cy="20" r="12.5"></circle>
        <circle cx="20" cy="20" r="9.2"></circle>
      </svg>`;
    }
    if (id === "tubo_rect") {
      return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true">
        <rect x="6" y="10" width="28" height="20" rx="2.5"></rect>
        <rect x="10" y="14" width="20" height="12" rx="1"></rect>
      </svg>`;
    }
    return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
      <circle cx="20" cy="20" r="11" fill="currentColor" fill-opacity="0.22"></circle>
      <line x1="12" y1="28" x2="28" y2="12" stroke-width="1.8"></line>
    </svg>`;
  }

  function resultSketchSVG(shapeId, val, refSize) {
    if (shapeId === "chapa") {
      return `<svg viewBox="0 0 320 130" role="img" aria-label="Esquema acotado de chapa plegada">
        <rect width="320" height="130" fill="#f8fafc" rx="6"></rect>
        <path d="M55 24 L55 76 Q55 96 75 96 L258 96" fill="none" stroke="#0f4c81" stroke-width="14" stroke-linecap="butt"></path>
        <path d="M55 24 L55 76 Q55 96 75 96 L258 96" fill="none" stroke="#e6f0f9" stroke-width="10" stroke-linecap="butt"></path>
        <circle cx="206" cy="96" r="5" fill="#ffffff" stroke="#101828" stroke-width="2"></circle>
        <line x1="76" y1="74" x2="108" y2="44" stroke="#9a5700" stroke-width="2"></line>
        <circle cx="76" cy="74" r="3" fill="#9a5700"></circle>
        <text x="112" y="42" font-size="12" font-weight="800" fill="#6e3d00">Ri = ${fmtNum(val)} mm</text>
        <line x1="34" y1="24" x2="34" y2="96" stroke="#101828" stroke-width="1.5" stroke-dasharray="3,2"></line>
        <text x="8" y="64" font-size="10" font-weight="700" fill="#101828">Ala</text>
        <text x="240" y="76" font-size="11" font-weight="700" fill="#0f4c81">e = ${fmtNum(refSize)} mm</text>
        <line x1="125" y1="116" x2="206" y2="116" stroke="#101828" stroke-width="1.5"></line>
        <text x="130" y="127" font-size="10" font-weight="700" fill="#101828">dist. agujero mín.</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 320 130" role="img" aria-label="Esquema acotado de curva con radio al eje CLR">
      <rect width="320" height="130" fill="#f8fafc" rx="6"></rect>
      <path d="M55 92 L135 92 A48 48 0 0 0 183 44 L183 22" fill="none" stroke="#0f4c81" stroke-width="18" stroke-linecap="butt"></path>
      <path d="M55 92 L135 92 A48 48 0 0 0 183 44 L183 22" fill="none" stroke="#e6f0f9" stroke-width="12" stroke-linecap="butt"></path>
      <path d="M55 92 L135 92 A48 48 0 0 0 183 44 L183 22" fill="none" stroke="#9a5700" stroke-width="2" stroke-dasharray="5,4"></path>
      <circle cx="135" cy="44" r="3.5" fill="#9a5700"></circle>
      <line x1="135" y1="44" x2="170" y2="78" stroke="#9a5700" stroke-width="2"></line>
      <text x="195" y="76" font-size="12" font-weight="800" fill="#6e3d00">CLR = ${fmtNum(val)} mm</text>
      <line x1="55" y1="112" x2="135" y2="112" stroke="#101828" stroke-width="1.5"></line>
      <text x="58" y="125" font-size="10" font-weight="700" fill="#101828">Tramo recto mín.</text>
      <text x="200" y="34" font-size="11" font-weight="700" fill="#0f4c81">D = ${fmtNum(refSize)} mm</text>
    </svg>`;
  }

  /* ===================== RENDER TABLA COMPLETA ===================== */
  function renderReferenceTable(tableInfo, matchedIdx, isSheet) {
    if (!tableInfo || !tableInfo.rows || !tableInfo.rows.length) return "";
    if (isSheet) {
      const rowsHtml = tableInfo.rows
        .map(
          (r, i) => `
          <tr class="${i === matchedIdx ? "row-match" : ""}">
            <td>${fmtNum(r.min)} – ${fmtNum(r.max)}</td>
            <td>${fmtNum(r.rPerp)} mm</td>
            <td>${fmtNum(r.rPar)} mm</td>
            <td>V${fmtNum(r.vRef, 0)}</td>
          </tr>`
        )
        .join("");
      return `
        <div class="field-hint">${escapeHtml(tableInfo.source || tableInfo.name)} · unidad: mm</div>
        <div class="data-table-wrap">
          <table class="data-table" aria-label="Tabla completa de espesores y radios mínimos">
            <thead>
              <tr>
                <th>Espesor e</th>
                <th>Ri ⊥ lam.</th>
                <th>Ri ∥ lam.</th>
                <th>Matriz V</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>`;
    }
    const rowsHtml = tableInfo.rows
      .map(
        (r, i) => `
        <tr class="${i === matchedIdx ? "row-match" : ""}">
          <td>${fmtNum(r.min)} – ${fmtNum(r.max)}</td>
          <td>${fmtNum(r.clrStd)}·D</td>
          <td>${fmtNum(r.clrTight)}·D</td>
        </tr>`
      )
      .join("");
    return `
      <div class="field-hint">${escapeHtml(tableInfo.source)} · unidad: mm</div>
      <div class="data-table-wrap">
        <table class="data-table" aria-label="Tabla completa de diámetros y CLR">
          <thead>
            <tr>
              <th>Diámetro D</th>
              <th>Estándar</th>
              <th>Con mandril</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  /* ===================== RENDER PRINCIPAL ===================== */
  function render() {
    updateTabbar();
    if (state.tab === "guardados") {
      renderGuardados();
    } else if (state.tab === "aprender") {
      renderAprender();
    } else if (state.step === "p1") {
      renderP1();
    } else if (state.step === "p2") {
      renderP2();
    } else if (state.step === "result") {
      renderResult();
    } else if (state.step === "compare") {
      renderCompare();
    }
  }

  function updateTabbar() {
    els.tabbar.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === state.tab;
      btn.classList.toggle("active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
  }

  function setTopbar({ title, subtitle = "", back = null, rightHtml = "", brand = false }) {
    els.topbar.innerHTML = `
      ${back ? `<button type="button" class="back-btn" id="topbar-back">‹ ${back}</button>` : ""}
      <div class="topbar-title-group">
        <h1${brand ? ` class="brand-title"` : ""}>${title}</h1>
        ${subtitle ? `<p class="topbar-sub">${subtitle}</p>` : ""}
      </div>
      ${rightHtml}
    `;
    if (back) {
      document.getElementById("topbar-back").addEventListener("click", () => {
        if (state.step === "compare") state.step = "result";
        else if (state.step === "result") state.step = "p2";
        else state.step = "p1";
        render();
        els.body.focus();
      });
    }
  }

  /* ===================== CHIPS CON VALOR PERSONALIZADO NARANJA ===================== */
  function renderPresetChips(key, presets, rawVal, suffix = "", dec = 1) {
    const parsed = parseDecimal(rawVal);
    const hasValid = Number.isFinite(parsed) && parsed > 0;
    const items = presets.map((p) => ({
      val: p,
      label: `${fmtNum(p, dec)}${suffix}`,
      isCustom: false,
      isActive: hasValid && Math.abs(parsed - p) < 0.001
    }));

    if (hasValid && !items.some((x) => x.isActive)) {
      items.push({
        val: parsed,
        label: `${fmtNum(parsed, Number.isInteger(parsed) && dec === 0 ? 0 : 1)}${suffix}`,
        isCustom: true,
        isActive: true
      });
      items.sort((a, b) => a.val - b.val);
    }

    return items
      .map((it) => {
        const cls = it.isCustom ? "custom-active" : it.isActive ? "active" : "";
        const dataVal = dec === 0 && Number.isInteger(it.val) ? String(it.val) : fmtNum(it.val);
        const title = it.isCustom ? ` title="Valor personalizado seleccionado"` : "";
        return `<button type="button" class="chip-btn ${cls}" data-set="${key}" data-val="${dataVal}"${title}>${it.label}</button>`;
      })
      .join("");
  }

  /* ---------- P1: INICIO / CONSULTAR ---------- */
  function renderP1() {
    setTopbar({
      title: "Orlombus",
      brand: true,
      rightHtml: `<button type="button" class="guide-btn" id="btn-open-guide" aria-label="Abrir guía rápida">Guía</button>`
    });
    els.footer.hidden = true;

    const gridCards = DATA.shapes
      .map(
        (s) => `
      <button type="button" class="shape-card ${s.id === "tubo_rect" ? "wide" : ""}" data-shape="${s.id}">
        ${shapeIconSVG(s.id, s.id === "tubo_rect" ? 38 : 38)}
        <div>
          <strong>${s.name}</strong>
          <span>${s.subtitle}</span>
        </div>
      </button>
    `
      )
      .join("");

    const catalogTiles = state.customCatalogs
      .map(
        (cat) => `
        <button type="button" class="context-tile ${state.frameworkId === cat.id ? "active" : ""}" data-activate-cat="${cat.id}">
          <span>${escapeHtml(cat.name)}</span>
          <small>${cat.rows.length} tramos</small>
        </button>`
      )
      .join("");

    const recentsHtml = state.history
      .slice(0, 3)
      .map(
        (h) => `
      <button type="button" class="recent-item" data-history="${h.id}">
        <div>
          <div class="recent-title">${escapeHtml(h.label)}</div>
          <div class="recent-meta">${escapeHtml(h.meta)}</div>
        </div>
        <span aria-hidden="true">›</span>
      </button>
    `
      )
      .join("");

    const catCount = state.customCatalogs.length;
    const activeSys = getStandardSystem();
    const catCountText =
      catCount === 0
        ? "Aún no hay catálogos cargados."
        : catCount === 1
          ? "Hay 1 contexto cargado."
          : `Hay ${catCount} contextos cargados.`;

    els.body.innerHTML = `
      <section class="std-picker-card" aria-label="Elegir sistema normativo">
        <button type="button" class="std-trigger-btn" id="home-std-trigger" aria-haspopup="dialog" aria-label="Norma o región de referencia: ${escapeHtml(activeSys.short)} — ${escapeHtml(activeSys.region)}. Tocar para cambiar.">
          <span style="min-width:0;flex:1;">
            <span class="std-trigger-kicker">1. Norma / región de referencia</span>
            <span class="std-trigger-main">${escapeHtml(activeSys.short)}</span>
            <span class="std-trigger-sub">${escapeHtml(activeSys.region)} · Tocá para cambiar</span>
          </span>
          <span class="std-trigger-chevron" aria-hidden="true">▾</span>
        </button>
      </section>

      <h2 class="block-heading" style="margin-top:4px;">2. Elegí la forma geométrica</h2>
      <div class="shape-grid">${gridCards}</div>

      <section class="catalog-banner" aria-label="Cargar catálogo de fabricante">
        <button type="button" class="catalog-toggle" id="btn-toggle-cat" aria-expanded="${state.catalogPanelOpen}">
          <div class="catalog-banner-head">
            <div class="catalog-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </div>
            <div>
              <strong>Cargar catálogo de fabricante${catCount ? ` (${catCount})` : ""}</strong>
              <p>${state.catalogPanelOpen ? "Subí PDF, CSV, XLSX, JSON o imagen." : "Subí… o imagen."}</p>
            </div>
          </div>
          <span aria-hidden="true" style="font-size:18px;font-weight:800;color:#0f4c81;">${state.catalogPanelOpen ? "▴" : "▾"}</span>
        </button>
        ${
          state.catalogPanelOpen
            ? `<div class="catalog-banner-body">
                <p class="catalog-full-desc">Subí la ficha o tabla del proveedor y se genera un <strong>contexto propio aislado</strong>.</p>
                <div class="field-hint">${catCountText}</div>
                ${catCount ? `<div class="context-grid-3">${catalogTiles}</div>` : ""}
                <button type="button" class="btn btn-secondary" style="width:100%;" id="btn-upload-catalog">
                  ＋ Importar catálogo y crear contexto
                </button>
              </div>`
            : ""
        }
      </section>

      <h2 class="block-heading">Recientes (1 toque)</h2>
      <div class="recent-list">${recentsHtml || `<div class="empty-state">Todavía no tenés consultas recientes.</div>`}</div>
    `;

    document.getElementById("btn-open-guide").addEventListener("click", () => {
      state.tutorialStep = 0;
      openTutorialSheet();
    });

    document.getElementById("home-std-trigger").addEventListener("click", openStandardSystemSheet);

    document.getElementById("btn-toggle-cat").addEventListener("click", () => {
      state.catalogPanelOpen = !state.catalogPanelOpen;
      renderP1();
    });

    const upBtn = document.getElementById("btn-upload-catalog");
    if (upBtn) upBtn.addEventListener("click", openCatalogUploadSheet);

    els.body.querySelectorAll("[data-activate-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.frameworkId = btn.dataset.activateCat;
        showToast(`Contexto activo: ${getFramework().label}`);
        renderP1();
      });
    });

    els.body.querySelectorAll("[data-shape]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.shapeId = btn.dataset.shape;
        const shape = getShape();
        state.inputs.proceso = shape.procesos[0];
        state.step = "p2";
        render();
        els.body.focus();
      });
    });

    els.body.querySelectorAll("[data-history]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.history.find((x) => x.id === btn.dataset.history);
        if (!item) return;
        applySnapshot(item.snapshot);
        state.step = "result";
        render();
        els.body.focus();
      });
    });
  }

  /* ---------- P2 / P3: MATERIAL Y MEDIDAS ---------- */
  function renderP2() {
    const shape = getShape();
    const mat = getMaterialFamily();
    const grade = getGrade();
    const tr = getTreatment();
    const fw = getFramework();
    const val = validateInputs();

    setTopbar({
      title: shape.name,
      subtitle: `${getStandardSystem().short} · ${shape.id === "chapa" ? getRegionalStdLabel(mat.id) : getRegionalStdLabel("tubular")}`,
      back: "Formas"
    });

    const stdOptions = DATA.standardSystems
      .map((s) => `<option value="${s.id}" ${s.id === state.standardSystemId ? "selected" : ""}>${s.label}</option>`)
      .join("");
    const matOptions = DATA.materials
      .map((m) => `<option value="${m.id}" ${m.id === state.materialFamilyId ? "selected" : ""}>${m.family}</option>`)
      .join("");
    const gradeOptions = buildGradeOptgroups(mat, state.gradeId);
    const treatmentOptions = DATA.treatments
      .map((t) => `<option value="${t.id}" ${t.id === state.treatmentId ? "selected" : ""}>${t.label}</option>`)
      .join("");

    let dimHtml = "";
    if (shape.id === "chapa") {
      const tbl = DATA.standardTables.makeSheetTable(mat.id, grade, tr.mult);
      dimHtml = `
        <div class="field">
          <div class="field-label-row">
            <label for="in-espesor">Espesor (e)</label>
            <span class="unit-tag">mm</span>
          </div>
          <input id="in-espesor" class="control ${val.errors.espesor ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.espesor}" placeholder="ej. 2,0" />
          <div class="preset-row">
            ${renderPresetChips("espesor", shape.presetsEspesor, state.inputs.espesor, "", 1)}
          </div>
          ${val.errors.espesor ? `<div class="error-box" role="alert"><strong>[X] Dato inválido</strong>${val.errors.espesor}</div>` : `<div class="field-hint">Rango tabulado en <strong>${escapeHtml(getRegionalStdLabel(mat.id))}</strong>: ${fmtNum(tbl.minLimit)}–${fmtNum(tbl.maxLimit)} mm.</div>`}
        </div>
      `;
    } else if (shape.id === "cano") {
      dimHtml = `
        <div class="field">
          <div class="field-label-row">
            <label for="in-nominal">Diámetro nominal (DN)</label>
            <span class="unit-tag">ref. ext.</span>
          </div>
          <select id="in-nominal" class="control">
            ${shape.nominalOptions.map((o, i) => `<option value="${i}" ${i === state.inputs.nominalIdx ? "selected" : ""}>${o.label}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <div class="field-label-row">
            <label for="in-pared">Espesor de pared (t)</label>
            <span class="unit-tag">mm</span>
          </div>
          <input id="in-pared" class="control ${val.errors.pared ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.pared}" />
          <div class="preset-row">
            ${renderPresetChips("pared", shape.presetsPared, state.inputs.pared, "", 1)}
          </div>
          ${val.errors.pared ? `<div class="error-box" role="alert"><strong>[X] Dato imposible</strong>${val.errors.pared}${val.quickFix ? `<button type="button" class="btn-inline-fix" id="btn-quick-fix">${val.quickFix.label}</button>` : ""}</div>` : ""}
        </div>
      `;
    } else if (shape.id === "tubo_redondo") {
      dimHtml = `
        <div class="field">
          <div class="field-label-row">
            <label for="in-diametroExt">Diámetro exterior (D)</label>
            <span class="unit-tag">mm</span>
          </div>
          <input id="in-diametroExt" class="control ${val.errors.diametroExt ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.diametroExt}" />
          <div class="preset-row">
            ${renderPresetChips("diametroExt", shape.presetsD, state.inputs.diametroExt, "", 1)}
          </div>
          ${val.errors.diametroExt ? `<div class="error-box" role="alert"><strong>[X] Dato inválido</strong>${val.errors.diametroExt}</div>` : ""}
        </div>
        <div class="field">
          <div class="field-label-row">
            <label for="in-pared">Espesor de pared (t)</label>
            <span class="unit-tag">mm</span>
          </div>
          <input id="in-pared" class="control ${val.errors.pared ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.pared}" />
          <div class="preset-row">
            ${renderPresetChips("pared", shape.presetsPared, state.inputs.pared, "", 1)}
          </div>
          ${val.errors.pared ? `<div class="error-box" role="alert"><strong>[X] Dato geométricamente imposible</strong>${val.errors.pared}${val.quickFix ? `<button type="button" class="btn-inline-fix" id="btn-quick-fix">${val.quickFix.label}</button>` : ""}</div>` : ""}
        </div>
      `;
    } else if (shape.id === "tubo_rect") {
      dimHtml = `
        <div class="two-col field">
          <div>
            <div class="field-label-row"><label for="in-ancho">Lado A</label><span class="unit-tag">mm</span></div>
            <input id="in-ancho" class="control ${val.errors.ancho ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.ancho}" />
          </div>
          <div>
            <div class="field-label-row"><label for="in-alto">Lado B</label><span class="unit-tag">mm</span></div>
            <input id="in-alto" class="control ${val.errors.alto ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.alto}" />
          </div>
        </div>
        <div class="field">
          <div class="field-label-row"><label for="in-pared">Espesor de pared (t)</label><span class="unit-tag">mm</span></div>
          <input id="in-pared" class="control ${val.errors.pared ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.pared}" />
          <div class="preset-row">
            ${renderPresetChips("pared", shape.presetsPared, state.inputs.pared, "", 1)}
          </div>
          ${val.errors.pared ? `<div class="error-box" role="alert"><strong>[X] Dato imposible</strong>${val.errors.pared}</div>` : ""}
        </div>
      `;
    } else {
      dimHtml = `
        <div class="field">
          <div class="field-label-row"><label for="in-diametroVarilla">Diámetro macizo (Ø)</label><span class="unit-tag">mm</span></div>
          <input id="in-diametroVarilla" class="control ${val.errors.diametroVarilla ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.diametroVarilla}" />
          <div class="preset-row">
            ${renderPresetChips("diametroVarilla", shape.presetsD, state.inputs.diametroVarilla, "", 1)}
          </div>
          ${val.errors.diametroVarilla ? `<div class="error-box" role="alert"><strong>[X] Dato inválido</strong>${val.errors.diametroVarilla}</div>` : ""}
        </div>
      `;
    }

    const advSummary =
      shape.id === "chapa"
        ? `${state.inputs.proceso} · Lam: ${state.inputs.laminado === "perpendicular" ? "⊥" : state.inputs.laminado === "paralelo" ? "∥" : "sin definir"}`
        : `${state.inputs.proceso} · Costura: ${state.inputs.costura === "no_def" ? "sin definir" : state.inputs.costura}`;

    els.body.innerHTML = `
      <div class="card">
        <div class="field">
          <div class="field-label-row"><label for="in-std">Norma / región</label></div>
          <select id="in-std" class="control">${stdOptions}</select>
        </div>
        <div class="field">
          <div class="field-label-row"><label for="in-mat">Material (familia)</label></div>
          <select id="in-mat" class="control">${matOptions}</select>
        </div>
        <div class="field">
          <div class="field-label-row"><label for="in-grade">Aleación / grado</label></div>
          <select id="in-grade" class="control">${gradeOptions}</select>
        </div>
        <div class="field">
          <div class="field-label-row"><label for="in-treat">Estado / tratamiento térmico</label></div>
          <select id="in-treat" class="control">${treatmentOptions}</select>
          ${tr.warning ? `<div class="warn-inline"><strong>[!] Atención:</strong> ${escapeHtml(tr.warning)}</div>` : ""}
        </div>
      </div>

      <div class="card">
        ${dimHtml}
        <div class="field">
          <div class="field-label-row">
            <label for="in-angulo">${shape.id === "chapa" ? "Ángulo de pliegue" : "Ángulo de curva"}</label>
            <span class="unit-tag">°</span>
          </div>
          <input id="in-angulo" class="control ${val.errors.angulo ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.angulo}" />
          <div class="preset-row">
            ${renderPresetChips("angulo", [45, 90, 120, 135, 180], state.inputs.angulo, "°", 0)}
          </div>
          ${val.errors.angulo ? `<div class="error-box" role="alert"><strong>[X] Ángulo fuera de rango</strong>${val.errors.angulo}</div>` : ""}
        </div>
      </div>

      <div class="accordion">
        <button type="button" class="accordion-trigger" id="acc-adv" aria-expanded="${state.showAdvanced}">
          <div>
            <strong>Más parámetros (opcional)</strong>
            <small>${advSummary}</small>
          </div>
          <span aria-hidden="true">${state.showAdvanced ? "▴" : "▾"}</span>
        </button>
        ${
          state.showAdvanced
            ? `<div class="accordion-body">
              <div class="field">
                <div class="field-label-row"><label for="in-proceso">Proceso</label></div>
                <select id="in-proceso" class="control">
                  ${shape.procesos.map((p) => `<option value="${p}" ${p === state.inputs.proceso ? "selected" : ""}>${p}</option>`).join("")}
                </select>
              </div>
              ${
                shape.id === "chapa"
                  ? `<div class="field">
                    <div class="field-label-row"><label for="in-laminado">Dirección respecto del laminado</label></div>
                    <select id="in-laminado" class="control">
                      <option value="perpendicular" ${state.inputs.laminado === "perpendicular" ? "selected" : ""}>Perpendicular al laminado (⊥, recomendado)</option>
                      <option value="paralelo" ${state.inputs.laminado === "paralelo" ? "selected" : ""}>Paralelo al laminado (∥, radio mayor)</option>
                      <option value="no_def" ${state.inputs.laminado === "no_def" ? "selected" : ""}>Sin especificar</option>
                    </select>
                  </div>`
                  : `<div class="field">
                    <div class="field-label-row"><label for="in-costura">Posición de la costura</label></div>
                    <select id="in-costura" class="control">
                      <option value="no_def" ${state.inputs.costura === "no_def" ? "selected" : ""}>Sin especificar</option>
                      <option value="neutra" ${state.inputs.costura === "neutra" ? "selected" : ""}>En zona neutra</option>
                      <option value="interior" ${state.inputs.costura === "interior" ? "selected" : ""}>Interior de la curva</option>
                    </select>
                  </div>`
              }
              <div class="field">
                <div class="field-label-row">
                  <label for="in-elong">Elongación del material (A)</label>
                  <span class="unit-tag">%</span>
                </div>
                <input id="in-elong" class="control ${val.errors.elongacionPct ? "invalid" : ""}" type="text" inputmode="decimal" value="${state.inputs.elongacionPct}" placeholder="Ej. ${fmtNum(getGrade().demoElong * 100, 0)} (opcional)" />
                <div class="field-hint">Si lo completás, se aplica en el marco <strong>Cálculo teórico</strong>.</div>
                ${val.errors.elongacionPct ? `<div class="error-box" role="alert">${val.errors.elongacionPct}</div>` : ""}
              </div>
            </div>`
            : ""
        }
      </div>
    `;

    els.footer.hidden = false;
    els.footer.innerHTML = `
      <div class="frame-selector-bar">
        <span>Contexto: <strong>${escapeHtml(fw.label)}</strong></span>
        <button type="button" class="link-btn" id="btn-change-fw-p2">Cambiar marco</button>
      </div>
      <button type="button" class="btn btn-primary btn-lg" id="btn-calc" ${val.valid ? "" : "disabled"}>
        ${val.valid ? "VER RESULTADOS" : "CORREGÍ LOS ERRORES PARA VER"}
      </button>
    `;

    document.getElementById("in-std").addEventListener("change", (e) => {
      state.standardSystemId = e.target.value;
      renderP2();
    });
    document.getElementById("in-mat").addEventListener("change", (e) => {
      state.materialFamilyId = e.target.value;
      state.gradeId = getMaterialFamily().grades[0].id;
      renderP2();
    });
    document.getElementById("in-grade").addEventListener("change", (e) => {
      state.gradeId = e.target.value;
      renderP2();
    });
    document.getElementById("in-treat").addEventListener("change", (e) => {
      state.treatmentId = e.target.value;
      renderP2();
    });
    const bindField = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        state.inputs[key] = el.value;
        renderP2();
      });
    };
    bindField("in-espesor", "espesor");
    bindField("in-diametroExt", "diametroExt");
    bindField("in-pared", "pared");
    bindField("in-ancho", "ancho");
    bindField("in-alto", "alto");
    bindField("in-diametroVarilla", "diametroVarilla");
    bindField("in-angulo", "angulo");
    bindField("in-proceso", "proceso");
    bindField("in-laminado", "laminado");
    bindField("in-costura", "costura");
    bindField("in-elong", "elongacionPct");

    const nomEl = document.getElementById("in-nominal");
    if (nomEl) {
      nomEl.addEventListener("change", () => {
        state.inputs.nominalIdx = Number(nomEl.value);
        const opt = shape.nominalOptions[state.inputs.nominalIdx];
        if (opt) state.inputs.pared = fmtNum(opt.t);
        renderP2();
      });
    }

    els.body.querySelectorAll("[data-set]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.inputs[btn.dataset.set] = btn.dataset.val;
        renderP2();
      });
    });

    const quickFixBtn = document.getElementById("btn-quick-fix");
    if (quickFixBtn && val.quickFix) {
      quickFixBtn.addEventListener("click", val.quickFix.apply);
    }

    document.getElementById("acc-adv").addEventListener("click", () => {
      state.showAdvanced = !state.showAdvanced;
      renderP2();
    });

    document.getElementById("btn-change-fw-p2").addEventListener("click", openFrameworkSheet);
    document.getElementById("btn-calc").addEventListener("click", () => {
      if (!validateInputs().valid) return;
      pushHistory();
      state.step = "result";
      render();
      els.body.focus();
    });
  }

  /* ---------- P4 / P5 / P8: RESULTADO ---------- */
  function renderResult() {
    const shape = getShape();
    const mat = getMaterialFamily();
    const res = resolveForFramework(state.frameworkId);
    const totalFw = getAllFrameworks().length;
    const statusCls =
      res.status === "ok"
        ? "status-ok"
        : res.status === "est"
          ? "status-est"
          : res.status === "warn"
            ? "status-warn"
            : "status-empty";

    const refSize =
      shape.id === "chapa"
        ? parseDecimal(state.inputs.espesor) || 2
        : shape.id === "cano"
          ? (shape.nominalOptions[state.inputs.nominalIdx] || shape.nominalOptions[0]).d
          : shape.id === "tubo_redondo"
            ? parseDecimal(state.inputs.diametroExt) || 38.1
            : shape.id === "tubo_rect"
              ? Math.max(parseDecimal(state.inputs.ancho) || 40, parseDecimal(state.inputs.alto) || 20)
              : parseDecimal(state.inputs.diametroVarilla) || 12;

    setTopbar({
      title: `${shape.short} · ${mat.family}`,
      subtitle: getActiveDimensionsSummary(),
      back: "Editar"
    });

    const heroHtml =
      res.primaryValue != null
        ? `
      <div class="hero-result">
        <div class="hero-kicker">${res.primaryLabel}</div>
        <div class="hero-value-row">
          <div class="hero-value">${fmtNum(res.primaryValue)} mm</div>
          <span class="hero-formula-tag">${res.primaryFormulaTag}</span>
        </div>
        <div class="hero-placeholder-note">${escapeHtml(res.sourceTitle)}</div>
        <div class="sketch-box">${resultSketchSVG(shape.id, res.primaryValue, refSize)}</div>
      </div>`
        : `
      <div class="hero-result">
        <div class="hero-kicker">${res.primaryLabel}</div>
        <div class="hero-value-row">
          <div class="hero-value">—</div>
          <span class="hero-formula-tag">${res.status === "warn" ? "Fuera de tabla" : "Sin dato"}</span>
        </div>
        <p class="section-intro" style="margin:6px 0 12px;">No mostramos un número mezclado o extrapolado de otro marco para preservar la trazabilidad.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" id="btn-empty-pick">Elegir otro marco</button>
          <button type="button" class="btn btn-primary" id="btn-empty-compare">Comparar (${totalFw})</button>
        </div>
      </div>`;

    const fullTableHtml = res.tableInfo
      ? `
      <div class="accordion">
        <button type="button" class="accordion-trigger" id="acc-full-table" aria-expanded="${state.showFullTable}">
          <div>
            <strong>Tabla completa tabulada (${res.tableInfo.rows.length} tramos)</strong>
            <small>${escapeHtml(res.tableInfo.source || res.tableInfo.name)}</small>
          </div>
          <span aria-hidden="true">${state.showFullTable ? "▴" : "▾"}</span>
        </button>
        ${
          state.showFullTable
            ? `<div class="accordion-body">${renderReferenceTable(res.tableInfo, res.matchedRowIndex, shape.id === "chapa")}</div>`
            : ""
        }
      </div>`
      : "";

    const extrasHtml = res.extras.length
      ? `<div class="card">
          <strong style="font-size:14px;">${shape.id === "chapa" ? "Otras distancias mínimas" : "Tramos y desarrollo"}</strong>
          <ul class="metrics-list">
            ${res.extras.map(([k, v]) => `<li><span>${k}</span><span class="val">${v}</span></li>`).join("")}
          </ul>
        </div>`
      : "";

    const risksHtml = res.risks
      ? `<div class="card">
          <strong style="font-size:14px;">Riesgos y herramental (orientativo)</strong>
          <div class="risk-grid">
            ${res.risks.map((r) => `<div class="risk-item ${r.cls}"><strong>${r.icon} ${r.label}</strong><span>${r.level}</span></div>`).join("")}
          </div>
        </div>`
      : "";

    const advHtml = res.advancedSections
      .map(
        (sec) => `
      <details class="accordion">
        <summary class="accordion-trigger" style="list-style:none;">
          <strong>${sec.title}</strong>
          <span aria-hidden="true">▾</span>
        </summary>
        <div class="accordion-body">
          <ul class="metrics-list">
            ${sec.rows.map(([k, v]) => `<li><span>${k}</span><span class="val">${v}</span></li>`).join("")}
          </ul>
        </div>
      </details>`
      )
      .join("");

    els.body.innerHTML = `
      <section class="status-banner ${statusCls}" aria-label="Estado de confiabilidad del resultado">
        <div class="status-top-row">
          <span class="frame-pill">${res.framework.badge}</span>
          <button type="button" class="status-change-btn" id="btn-change-fw">Cambiar marco ▾</button>
        </div>
        <div class="status-line">${res.statusLabel}</div>
        <p class="status-note">${escapeHtml(res.statusNote)}</p>
        ${
          res.status === "warn"
            ? `<div class="btn-row" style="margin-top:10px;">
                <button type="button" class="btn btn-ghost" style="min-height:42px;font-size:13px;" id="btn-jump-calc">Ver en Cálculo</button>
                <button type="button" class="btn btn-ghost" style="min-height:42px;font-size:13px;" id="btn-jump-trial">Ensayo propio</button>
              </div>`
            : ""
        }
      </section>

      ${heroHtml}
      ${fullTableHtml}
      ${extrasHtml}
      ${risksHtml}
      ${advHtml}

      <div class="btn-row" style="margin-top:4px;">
        <button type="button" class="btn btn-ghost" id="btn-fav">☆ Guardar</button>
        <button type="button" class="btn btn-ghost" id="btn-trial">＋ Ensayo propio</button>
      </div>
    `;

    els.footer.hidden = false;
    els.footer.innerHTML = `
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" id="btn-origin">Base técnica</button>
        <button type="button" class="btn btn-primary" id="btn-compare">Comparar (${totalFw})</button>
      </div>
    `;

    document.getElementById("btn-change-fw").addEventListener("click", openFrameworkSheet);
    document.getElementById("btn-origin").addEventListener("click", () => openOriginSheet(res));
    document.getElementById("btn-compare").addEventListener("click", () => {
      state.step = "compare";
      render();
      els.body.focus();
    });
    document.getElementById("btn-fav").addEventListener("click", saveFavorite);
    document.getElementById("btn-trial").addEventListener("click", openTrialSheet);

    const accTbl = document.getElementById("acc-full-table");
    if (accTbl) {
      accTbl.addEventListener("click", () => {
        state.showFullTable = !state.showFullTable;
        renderResult();
      });
    }

    const emptyPick = document.getElementById("btn-empty-pick");
    if (emptyPick) emptyPick.addEventListener("click", openFrameworkSheet);
    const emptyCmp = document.getElementById("btn-empty-compare");
    if (emptyCmp)
      emptyCmp.addEventListener("click", () => {
        state.step = "compare";
        render();
      });

    const jumpCalc = document.getElementById("btn-jump-calc");
    if (jumpCalc)
      jumpCalc.addEventListener("click", () => {
        state.frameworkId = "teorico";
        renderResult();
      });
    const jumpTrial = document.getElementById("btn-jump-trial");
    if (jumpTrial) jumpTrial.addEventListener("click", openTrialSheet);
  }

  /* ---------- P7: COMPARAR MARCOS LADO A LADO ---------- */
  function renderCompare() {
    const shape = getShape();
    const mat = getMaterialFamily();
    const allFw = getAllFrameworks();
    setTopbar({
      title: "Comparar contextos",
      subtitle: `${shape.short} · ${mat.family} · ${getActiveDimensionsSummary()}`,
      back: "Resultado"
    });

    const rows = allFw.map((fw) => {
      const r = resolveForFramework(fw.id);
      const isActive = fw.id === state.frameworkId;
      const shortState =
        r.status === "ok"
          ? "[✓] En rango"
          : r.status === "est"
            ? "[~] Estimado"
            : r.status === "warn"
              ? "[!] Fuera rango"
              : "[Ø] Sin datos";
      return `
        <tr class="${isActive ? "is-active" : ""}">
          <td>
            <strong>${escapeHtml(fw.label)}</strong><br/>
            <span style="font-size:11px;color:#475467;">${shortState}</span>
          </td>
          <td style="font-weight:800;white-space:nowrap;">${r.primaryValue != null ? `${fmtNum(r.primaryValue)} mm` : "—"}</td>
          <td style="text-align:right;">
            <button type="button" class="use-mini-btn ${isActive ? "active" : ""}" data-use-fw="${fw.id}">
              ${isActive ? "Activo" : "Usar"}
            </button>
          </td>
        </tr>
      `;
    });

    els.body.innerHTML = `
      <p class="section-intro">Cada marco y catálogo cargado responde con sus propias condiciones. No se promedian ni se mezclan en silencio.</p>
      <table class="compare-table" aria-label="Comparación de marcos de referencia">
        <thead>
          <tr>
            <th>Contexto / estado</th>
            <th>${shape.id === "chapa" ? "Ri mín." : "CLR mín."}</th>
            <th style="text-align:right;">Acción</th>
          </tr>
        </thead>
        <tbody>${rows.join("")}</tbody>
      </table>

      <div class="card" style="margin-top:12px;">
        <strong style="font-size:14px;">¿Por qué difieren los valores?</strong>
        <ul style="margin:8px 0 0;padding-left:18px;font-size:13px;line-height:1.45;color:#344054;">
          <li><strong>Normativo</strong> usa series preferidas y corta estrictamente fuera del rango tabulado.</li>
          <li><strong>Catálogos cargados</strong> reflejan la tabla específica entregada por un fabricante.</li>
          <li><strong>Herramienta / máquina</strong> parte de la matriz V o dado configurado en Mi taller.</li>
          <li><strong>Regla de taller</strong> prioriza márgenes rápidos de anteproyecto.</li>
          <li><strong>Cálculo teórico</strong> depende únicamente de la elongación <em>A</em> del material.</li>
        </ul>
      </div>
    `;

    els.footer.hidden = false;
    els.footer.innerHTML = `<button type="button" class="btn btn-secondary btn-lg" id="btn-back-res">Volver al resultado</button>`;

    els.body.querySelectorAll("[data-use-fw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.frameworkId = btn.dataset.useFw;
        state.step = "result";
        render();
        showToast(`Contexto activo: ${getFramework().label}`);
      });
    });

    document.getElementById("btn-back-res").addEventListener("click", () => {
      state.step = "result";
      render();
    });
  }

  /* ---------- TAB: GUARDADOS ---------- */
  function renderGuardados() {
    setTopbar({
      title: "Guardados",
      subtitle: "Catálogos, favoritos y Mi taller"
    });
    els.footer.hidden = true;

    const catalogsHtml = state.customCatalogs.length
      ? state.customCatalogs
          .map(
            (cat) => `
          <li>
            <span>
              <strong style="font-size:15px;">${escapeHtml(cat.name)}</strong><br/>
              <small style="color:#475467;">${escapeHtml(cat.fileName)} · ${cat.rows.length} tramos (${fmtNum(cat.minLimit)}–${fmtNum(cat.maxLimit)} mm)</small>
            </span>
            <span style="display:flex;gap:6px;flex-shrink:0;">
              <button type="button" class="mini-action-btn" data-rename-cat="${cat.id}">Renombrar</button>
              <button type="button" class="danger-link" data-del-cat="${cat.id}">Quitar</button>
            </span>
          </li>`
          )
          .join("")
      : `<li style="color:#475467;">Todavía no cargaste catálogos de fabricantes.</li>`;

    const favs = state.favorites.length
      ? state.favorites
          .map(
            (f) => `
          <button type="button" class="recent-item" data-fav="${f.id}">
            <div>
              <div class="recent-title">★ ${escapeHtml(f.label)}</div>
              <div class="recent-meta">${escapeHtml(f.meta)}</div>
            </div>
            <span>›</span>
          </button>`
          )
          .join("")
      : `<div class="empty-state">Aún no guardaste favoritos. Usá "☆ Guardar" desde un resultado.</div>`;

    const trials = state.ownTrials.length
      ? state.ownTrials
          .map(
            (t) => `
          <li>
            <span><strong>${t.shapeName}</strong> · ${t.materialName}<br/><small style="color:#475467;">${t.date} · ${escapeHtml(t.tool || "sin máquina")}</small></span>
            <span class="val">${fmtNum(parseDecimal(t.radius))} mm</span>
          </li>`
          )
          .join("")
      : `<li style="color:#475467;">Sin ensayos propios cargados todavía.</li>`;

    els.body.innerHTML = `
      <div class="card">
        <strong style="font-size:15px;">Mi taller (configuración rápida)</strong>
        <p class="field-hint">Usada por el marco <em>Herramienta / máquina</em> en chapa.</p>
        <div class="field" style="margin-top:8px;">
          <div class="field-label-row"><label for="cfg-v">Apertura de matriz en V habitual</label><span class="unit-tag">mm</span></div>
          <input id="cfg-v" class="control" type="text" inputmode="decimal" value="${state.workshopMatrixV}" />
          <div class="preset-row">
            ${[8, 12, 16, 20, 25, 32, 40].map((v) => `<button type="button" class="chip-btn ${parseDecimal(state.workshopMatrixV) === v ? "active" : ""}" data-set-v="${v}">V${v}</button>`).join("")}
          </div>
        </div>
      </div>

      <h2 class="block-heading">Catálogos cargados (${state.customCatalogs.length})</h2>
      <div class="card">
        <ul class="metrics-list">${catalogsHtml}</ul>
        <button type="button" class="btn btn-secondary" style="width:100%;margin-top:12px;" id="btn-upload-cat-tab">＋ Cargar nuevo catálogo</button>
      </div>

      <h2 class="block-heading">Favoritos (${state.favorites.length})</h2>
      <div class="recent-list">${favs}</div>

      <h2 class="block-heading">Ensayos propios (${state.ownTrials.length})</h2>
      <div class="card">
        <ul class="metrics-list">${trials}</ul>
        <button type="button" class="btn btn-secondary" style="width:100%;margin-top:12px;" id="btn-add-trial-tab">＋ Registrar nuevo ensayo propio</button>
      </div>
    `;

    document.getElementById("cfg-v").addEventListener("change", (e) => {
      state.workshopMatrixV = e.target.value;
      savePersisted();
      showToast("Matriz de Mi taller actualizada");
    });
    els.body.querySelectorAll("[data-set-v]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.workshopMatrixV = btn.dataset.setV;
        savePersisted();
        renderGuardados();
        showToast(`Matriz V${btn.dataset.setV} mm seleccionada`);
      });
    });
    els.body.querySelectorAll("[data-rename-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = state.customCatalogs.find((c) => c.id === btn.dataset.renameCat);
        if (!cat) return;
        const nuevo = window.prompt("Nuevo nombre para este catálogo / contexto:", cat.name);
        if (nuevo && nuevo.trim()) {
          cat.name = nuevo.trim();
          savePersisted();
          renderGuardados();
          showToast(`Renombrado a: ${cat.name}`);
        }
      });
    });
    els.body.querySelectorAll("[data-del-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delCat;
        state.customCatalogs = state.customCatalogs.filter((c) => c.id !== id);
        if (state.frameworkId === id) state.frameworkId = "normativo";
        savePersisted();
        renderGuardados();
        showToast("Catálogo eliminado");
      });
    });
    document.getElementById("btn-upload-cat-tab").addEventListener("click", openCatalogUploadSheet);
    els.body.querySelectorAll("[data-fav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = state.favorites.find((x) => x.id === btn.dataset.fav);
        if (!item) return;
        applySnapshot(item.snapshot);
        state.tab = "consultar";
        state.step = "result";
        render();
      });
    });
    document.getElementById("btn-add-trial-tab").addEventListener("click", openTrialSheet);
  }

  /* ---------- TAB: APRENDER ---------- */
  function renderAprender() {
    setTopbar({
      title: "Aprender",
      subtitle: "Marcos teóricos y glosario",
      rightHtml: `<button type="button" class="guide-btn" id="btn-tut-from-aprender">Tutorial</button>`
    });
    els.footer.hidden = true;

    els.body.innerHTML = `
      <h2 class="block-heading" style="margin-top:0;">Los marcos de referencia</h2>
      ${DATA.frameworks
        .map(
          (f) => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-size:15px;">${f.label}</strong>
            <span class="badge-inline">${f.badge}</span>
          </div>
          <p class="field-hint" style="margin-top:6px;"><strong>Base:</strong> ${f.basedOn}</p>
          <p class="field-hint"><strong>Sirve para:</strong> ${f.purpose}</p>
          <p class="field-hint"><strong>Límite:</strong> ${f.limit}</p>
        </div>`
        )
        .join("")}

      <h2 class="block-heading">Glosario técnico</h2>
      ${DATA.glossary
        .map(
          (g) => `
        <div class="card">
          <strong style="font-size:14px;">${g.term}</strong>
          <p class="field-hint" style="margin-top:4px;">${g.desc}</p>
        </div>`
        )
        .join("")}
    `;

    document.getElementById("btn-tut-from-aprender").addEventListener("click", openVideoTutorialSheet);
  }

  /* ===================== HOJAS INFERIORES ===================== */
  function openSheet(title, html) {
    els.sheetTitle.textContent = title;
    els.sheetContent.innerHTML = html;
    els.backdrop.hidden = false;
    els.sheetClose.focus();
  }

  function closeSheet() {
    els.backdrop.hidden = true;
    els.sheetContent.innerHTML = "";
  }

  /* ---------- HOJA: VIDEO TUTORIAL (YOUTUBE EMBEBIDO) ---------- */
  function openVideoTutorialSheet() {
    const vid = DATA.tutorialVideo;
    openSheet(
      "Tutorial en video",
      `
      <div class="video-embed-wrap">
        <iframe
          src="${vid.embedUrl}"
          title="${escapeHtml(vid.title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      </div>
      <p class="section-intro" style="margin-bottom:10px;">Ejemplo de video tutorial embebido dentro de <strong>Aprender → Tutorial</strong>.</p>
      <a href="${vid.youtubeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="width:100%;text-decoration:none;">
        Abrir video en YouTube ↗
      </a>
      `
    );
  }

  /* ---------- HOJA: TUTORIAL / GUÍA RÁPIDA ---------- */
  function openTutorialSheet() {
    const step = DATA.tutorialSteps[state.tutorialStep] || DATA.tutorialSteps[0];
    const isLast = state.tutorialStep >= DATA.tutorialSteps.length - 1;
    const dots = DATA.tutorialSteps
      .map((_, i) => `<span class="tut-dot ${i === state.tutorialStep ? "active" : ""}"></span>`)
      .join("");

    openSheet(
      "Guía rápida de uso",
      `
      <div class="tut-card">
        <h3>${step.title}</h3>
        <p style="margin:0;">${step.body}</p>
      </div>
      <div class="tut-dots" aria-hidden="true">${dots}</div>
      <div class="btn-row">
        <button type="button" class="btn btn-ghost" id="tut-prev" ${state.tutorialStep === 0 ? "disabled" : ""}>Anterior</button>
        <button type="button" class="btn btn-primary" id="tut-next">${isLast ? "Empezar a usar" : "Siguiente"}</button>
      </div>
      <div class="btn-row" style="margin-top:10px;">
        <button type="button" class="btn btn-secondary" id="tut-video">Ver video tutorial</button>
        <button type="button" class="btn btn-ghost" id="tut-glossary">Glosario</button>
      </div>
      `
    );

    const prev = document.getElementById("tut-prev");
    if (prev) {
      prev.addEventListener("click", () => {
        if (state.tutorialStep > 0) {
          state.tutorialStep -= 1;
          openTutorialSheet();
        }
      });
    }
    document.getElementById("tut-next").addEventListener("click", () => {
      if (isLast) closeSheet();
      else {
        state.tutorialStep += 1;
        openTutorialSheet();
      }
    });
    document.getElementById("tut-video").addEventListener("click", openVideoTutorialSheet);
    document.getElementById("tut-glossary").addEventListener("click", () => {
      closeSheet();
      state.tab = "aprender";
      render();
    });
  }

  /* ---------- HOJA: CARGAR CATÁLOGO DE FABRICANTE ---------- */
  function openCatalogUploadSheet() {
    openSheet(
      "Importar catálogo de fabricante",
      `
      <p class="section-intro">Al cargar una ficha o tabla se genera un <strong>nuevo espacio/contexto aislado</strong> para consultar o comparar contra las normas globales.</p>
      <div class="file-drop-zone">
        <strong>Elegí el archivo del proveedor</strong>
        <p class="field-hint" style="margin:4px 0 0;">Soporta <code>.csv</code> y <code>.json</code> (lectura real en el navegador) o <code>.pdf</code>, <code>.xlsx</code>, imagen (simulación de extracción asistida por IA/parser).</p>
        <input type="file" id="cat-file-input" accept=".csv,.json,.pdf,.xlsx,.xls,.png,.jpg,.jpeg" />
      </div>
      <button type="button" class="btn btn-ghost" style="width:100%;margin-bottom:10px;" id="cat-use-sample">
        Probar con catálogo PDF de ejemplo (sin archivo)
      </button>
      <div id="cat-preview-area"></div>
      `
    );

    const fileInput = document.getElementById("cat-file-input");
    const sampleBtn = document.getElementById("cat-use-sample");

    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const lower = file.name.toLowerCase();

      if (lower.endsWith(".json") || lower.endsWith(".csv")) {
        const reader = new FileReader();
        reader.onload = () => {
          const text = String(reader.result || "");
          const parsed = parseCatalogText(text, lower.endsWith(".json"));
          if (parsed && parsed.length) {
            renderCatalogPreview({
              fileName: file.name,
              name: file.name.replace(/\.(csv|json)$/i, ""),
              rows: parsed,
              extractionMethod: lower.endsWith(".json")
                ? "Lectura directa JSON en el cliente"
                : "Lectura directa CSV en el cliente"
            });
          } else {
            renderCatalogPreview({
              fileName: file.name,
              name: file.name.replace(/\.(csv|json)$/i, ""),
              rows: DATA.sampleExtractedCatalog,
              extractionMethod: "Formato no estándar — se muestran filas de ejemplo para revisión"
            });
          }
        };
        reader.readAsText(file);
      } else {
        renderCatalogPreview({
          fileName: file.name,
          name: file.name.replace(/\.(pdf|xlsx|xls|png|jpg|jpeg)$/i, ""),
          rows: DATA.sampleExtractedCatalog,
          extractionMethod: "Extracción asistida simulada (en producción: IA/OCR + script de parseo)"
        });
      }
    });

    sampleBtn.addEventListener("click", () => {
      renderCatalogPreview({
        fileName: "Catalogo_Proveedor_Ejemplo.pdf",
        name: "Catálogo Proveedor Ejemplo",
        rows: DATA.sampleExtractedCatalog,
        extractionMethod: "Extracción asistida simulada (en producción: IA/OCR + script de parseo)"
      });
    });
  }

  function parseCatalogText(text, isJson) {
    try {
      if (isJson) {
        const data = JSON.parse(text);
        const arr = Array.isArray(data) ? data : data.rows;
        if (!Array.isArray(arr)) return null;
        return arr
          .map((r) => ({
            min: Number(r.min),
            max: Number(r.max),
            rPerp: Number(r.rPerp ?? r.ri ?? r.radio),
            rPar: Number(r.rPar ?? r.ri ?? r.radio),
            vRef: Number(r.vRef ?? r.v ?? Math.round(Number(r.max) * 8))
          }))
          .filter((r) => Number.isFinite(r.min) && Number.isFinite(r.max) && Number.isFinite(r.rPerp));
      }
      // CSV: soporta cabecera y separador coma o punto y coma
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const out = [];
      for (const line of lines) {
        const cols = line.split(/[;\t,]/).map((c) => Number(c.trim().replace(",", ".")));
        if (cols.length >= 3 && Number.isFinite(cols[0]) && Number.isFinite(cols[1]) && Number.isFinite(cols[2])) {
          out.push({
            min: cols[0],
            max: cols[1],
            rPerp: cols[2],
            rPar: Number.isFinite(cols[3]) ? cols[3] : cols[2],
            vRef: Number.isFinite(cols[4]) ? cols[4] : Math.round(cols[1] * 8)
          });
        }
      }
      return out.length ? out : null;
    } catch {
      return null;
    }
  }

  function renderCatalogPreview(draft) {
    const area = document.getElementById("cat-preview-area");
    if (!area) return;
    const minLimit = Math.min(...draft.rows.map((r) => r.min));
    const maxLimit = Math.max(...draft.rows.map((r) => r.max));

    area.innerHTML = `
      <div class="card" style="background:#f8fafc;">
        <div class="field">
          <div class="field-label-row"><label for="cat-name">Nombre del nuevo contexto (editable)</label></div>
          <input id="cat-name" class="control cat-name-input" type="text" value="${escapeHtml(draft.name)}" placeholder="Ej. Ternium Chapa 2026" />
        </div>
        <div class="field-hint"><strong>Origen:</strong> ${escapeHtml(draft.fileName)}<br/><strong>Método:</strong> ${escapeHtml(draft.extractionMethod)}</div>
        <div class="field-hint" style="margin-top:6px;"><strong>Vista previa detectada (${draft.rows.length} tramos · ${fmtNum(minLimit)}–${fmtNum(maxLimit)} mm):</strong></div>
        ${renderReferenceTable({ rows: draft.rows, source: draft.fileName }, -1, true)}
        <button type="button" class="btn btn-primary btn-lg" style="margin-top:12px;" id="cat-confirm-save">
          Confirmar y crear contexto
        </button>
      </div>
    `;

    document.getElementById("cat-confirm-save").addEventListener("click", () => {
      const name = document.getElementById("cat-name").value.trim() || draft.name;
      const newCat = {
        id: `cat-${Date.now()}`,
        name,
        fileName: draft.fileName,
        materialLabel: "Según catálogo cargado",
        kind: "sheet",
        extractionMethod: draft.extractionMethod,
        minLimit,
        maxLimit,
        rows: draft.rows
      };
      state.customCatalogs.unshift(newCat);
      state.frameworkId = newCat.id;
      state.catalogPanelOpen = true;
      savePersisted();
      closeSheet();
      render();
      showToast(`Contexto creado: ${name}`);
    });
  }

  /* ---------- HOJA: BASE TÉCNICA Y TRAZABILIDAD ---------- */
  function openOriginSheet(res) {
    const shape = getShape();
    const mat = getMaterialFamily();
    const grade = getGrade();

    openSheet(
      "Base técnica y trazabilidad",
      `
      <div class="card" style="background:#f8fafc;">
        <div style="font-size:12px;font-weight:800;color:#475467;">MAGNITUD CALCULADA</div>
        <div style="font-size:22px;font-weight:900;margin:2px 0;">
          ${res.primaryValue != null ? `${fmtNum(res.primaryValue)} mm` : "Sin dato"}
        </div>
        <div style="font-size:13px;font-weight:700;">${res.framework.badge} · ${res.statusLabel}</div>
      </div>

      <div class="trace-step">
        <div class="step-num">1. Marco / contexto</div>
        <div class="step-body"><strong>${escapeHtml(res.framework.label)}</strong> — ${escapeHtml(res.framework.purpose)}</div>
      </div>
      <div class="trace-step">
        <div class="step-num">2. Documento y edición</div>
        <div class="step-body">${escapeHtml(res.sourceTitle)}<br/><small style="color:#475467;">${escapeHtml(res.sourceStatus)}</small></div>
      </div>
      <div class="trace-step">
        <div class="step-num">3. Condiciones de entrada</div>
        <div class="step-body">
          Forma: <strong>${shape.name}</strong><br/>
          Material: <strong>${mat.family}</strong> (${grade.label})<br/>
          Geometría: <strong>${getActiveDimensionsSummary()}</strong><br/>
          Proceso: <strong>${state.inputs.proceso}</strong>
        </div>
      </div>
      <div class="trace-step">
        <div class="step-num">4. Regla, tabla o ecuación aplicada</div>
        <div class="mono-box">${escapeHtml(res.ruleText)}</div>
      </div>
      <div class="trace-step">
        <div class="step-num">5. Rango de validez</div>
        <div class="step-body">${escapeHtml(res.rangeText)}<br/><strong>${escapeHtml(res.rangeCheck)}</strong></div>
      </div>
      <div class="trace-step">
        <div class="step-num">6. Limitaciones y verificación</div>
        <ul style="margin:4px 0 0;padding-left:18px;font-size:13px;line-height:1.4;">
          ${res.limitations.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}
        </ul>
      </div>

      <button type="button" class="btn btn-primary btn-lg" id="sheet-go-compare">Comparar todos los contextos</button>
      `
    );

    document.getElementById("sheet-go-compare").addEventListener("click", () => {
      closeSheet();
      state.step = "compare";
      render();
    });
  }

  function openStandardSystemSheet() {
    const html = DATA.standardSystems
      .map((sys) => {
        const active = sys.id === state.standardSystemId;
        return `
          <button type="button" class="std-sheet-option ${active ? "active" : ""}" data-pick-std="${sys.id}">
            <strong>
              <span>${escapeHtml(sys.short)} — ${escapeHtml(sys.region)}</span>
              ${active ? `<span aria-label="Seleccionada">✓</span>` : ""}
            </strong>
            <span>${escapeHtml(sys.desc)}</span>
          </button>`;
      })
      .join("");

    openSheet("Elegir norma / región", html);

    els.sheetContent.querySelectorAll("[data-pick-std]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.standardSystemId = btn.dataset.pickStd;
        state.frameworkId = "normativo";
        closeSheet();
        render();
        showToast(`Norma: ${getStandardSystem().short}`);
      });
    });
  }

  function openFrameworkSheet() {
    const items = getAllFrameworks()
      .map((f) => {
        const preview = state.step === "result" ? resolveForFramework(f.id) : null;
        const active = f.id === state.frameworkId;
        return `
          <button type="button" class="frame-option ${active ? "active" : ""}" data-pick-fw="${f.id}">
            <strong>
              <span>${escapeHtml(f.label)}</span>
              <span class="badge-inline">${preview && preview.primaryValue != null ? `${fmtNum(preview.primaryValue)} mm` : f.badge}</span>
            </strong>
            <p>${escapeHtml(f.purpose)}</p>
            <p style="margin-top:2px;"><em>Límite:</em> ${escapeHtml(f.limit)}</p>
          </button>`;
      })
      .join("");

    openSheet("Elegir marco o catálogo", items);

    els.sheetContent.querySelectorAll("[data-pick-fw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.frameworkId = btn.dataset.pickFw;
        closeSheet();
        render();
        showToast(`Contexto: ${getFramework().label}`);
      });
    });
  }

  function openTrialSheet() {
    const shape = getShape();
    const mat = getMaterialFamily();

    openSheet(
      "Registrar ensayo propio",
      `
      <p class="section-intro">Guardá una prueba real de tu taller para calibrar el marco <strong>Ensayo propio</strong>.</p>
      <div class="field">
        <div class="field-label-row"><label>Forma y material</label></div>
        <div class="mono-box">${shape.name} · ${mat.family}</div>
      </div>
      <div class="field">
        <div class="field-label-row"><label for="tr-radius">${shape.id === "chapa" ? "Radio interior logrado (Ri)" : "Radio al eje logrado (CLR)"}</label><span class="unit-tag">mm</span></div>
        <input id="tr-radius" class="control" type="text" inputmode="decimal" value="${shape.id === "chapa" ? "2,5" : "90,0"}" />
      </div>
      <div class="field">
        <div class="field-label-row"><label for="tr-tool">Máquina / matriz / dado</label></div>
        <input id="tr-tool" class="control" type="text" placeholder="Ej. Plegadora 40 t · V16" />
      </div>
      <div class="field">
        <div class="field-label-row"><label for="tr-notes">Observación</label></div>
        <input id="tr-notes" class="control" type="text" placeholder="Ej. Sin fisuras, springback ~2°" />
      </div>
      <button type="button" class="btn btn-primary btn-lg" id="tr-save">Guardar y activar en Ensayo propio</button>
      `
    );

    document.getElementById("tr-save").addEventListener("click", () => {
      const r = parseDecimal(document.getElementById("tr-radius").value);
      if (!Number.isFinite(r) || r <= 0) {
        showToast("Ingresá un radio válido mayor que 0");
        return;
      }
      const today = new Date().toLocaleDateString("es-AR");
      state.ownTrials = state.ownTrials.filter(
        (t) => !(t.shapeId === shape.id && t.materialFamilyId === mat.id)
      );
      state.ownTrials.unshift({
        shapeId: shape.id,
        shapeName: shape.short,
        materialFamilyId: mat.id,
        materialName: mat.family,
        radius: fmtNum(r),
        tool: document.getElementById("tr-tool").value.trim(),
        notes: document.getElementById("tr-notes").value.trim(),
        date: today
      });
      savePersisted();
      state.frameworkId = "propio";
      closeSheet();
      if (state.tab === "consultar" && state.step !== "p1") {
        state.step = "result";
      }
      render();
      showToast("Ensayo propio guardado");
    });
  }

  /* ===================== HISTORIAL / FAVORITOS ===================== */
  function createSnapshot() {
    return {
      shapeId: state.shapeId,
      standardSystemId: state.standardSystemId,
      materialFamilyId: state.materialFamilyId,
      gradeId: state.gradeId,
      treatmentId: state.treatmentId,
      frameworkId: state.frameworkId,
      ...state.inputs
    };
  }

  function applySnapshot(snap) {
    state.shapeId = snap.shapeId;
    if (snap.standardSystemId) state.standardSystemId = snap.standardSystemId;
    state.materialFamilyId = snap.materialFamilyId;
    state.gradeId = snap.gradeId;
    if (snap.treatmentId) state.treatmentId = snap.treatmentId;
    state.frameworkId = snap.frameworkId;
    Object.keys(state.inputs).forEach((k) => {
      if (snap[k] != null) state.inputs[k] = snap[k];
    });
  }

  function pushHistory() {
    const label = `${getShape().short} ${getMaterialFamily().family} · ${getActiveDimensionsSummary()}`;
    const meta = `Contexto: ${getFramework().label}`;
    const entry = {
      id: `h-${Date.now()}`,
      label,
      meta,
      snapshot: createSnapshot()
    };
    state.history = [entry, ...state.history.filter((x) => x.label !== label)].slice(0, 12);
    savePersisted();
  }

  function saveFavorite() {
    const label = `${getShape().short} ${getMaterialFamily().family} · ${getActiveDimensionsSummary()}`;
    const meta = `Contexto: ${getFramework().label}`;
    if (state.favorites.some((x) => x.label === label && x.meta === meta)) {
      showToast("Ya está en Favoritos");
      return;
    }
    state.favorites.unshift({
      id: `f-${Date.now()}`,
      label,
      meta,
      snapshot: createSnapshot()
    });
    savePersisted();
    showToast("Guardado en Favoritos");
  }

  /* ===================== EVENTOS GLOBALES ===================== */
  els.tabbar.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = btn.dataset.tab;
      if (state.tab === "consultar" && !state.step) state.step = "p1";
      render();
      els.body.focus();
    });
  });

  els.sheetClose.addEventListener("click", closeSheet);
  els.backdrop.addEventListener("click", (e) => {
    if (e.target === els.backdrop) closeSheet();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.backdrop.hidden) closeSheet();
  });

  render();
})();

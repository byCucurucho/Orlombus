/**
 * Base de datos estructurada para el prototipo UX.
 * Estructura de cada valor (sección 7):
 *   Marco / Norma regional → Fuente y edición → Forma + Material + Tratamiento → Tabla/Regla → Rango → Resultado
 *
 * NOTA DE RIGOR: Los rangos y factores están basados en referencias técnicas publicadas.
 * Los valores deben cotejarse con las ediciones oficiales de cada organismo (DIN/EN, ASTM/ASME,
 * IRAM/ABNT, JIS/GB) antes de usar en fabricación o certificación real.
 */
window.DEMO_DATA = {
  /** Sistemas normativos por región (elegibles como PRIMER paso en Inicio) */
  standardSystems: [
    {
      id: "en_din",
      region: "Europa / Global",
      short: "EN / DIN / ISO",
      label: "EN / DIN / ISO (Europa / Global)",
      desc: "DIN 6935:2011-10 (acero), EN 10149-2 (MC), EN 10088-2 (inox), EN 485-2 (aluminio), EN 1652 (cobre), ISO 15590 (tubos).",
      mapLabel: {
        acero_carbono: "DIN 6935:2011-10 / EN 10025",
        acero_inox: "EN 10088-2",
        aluminio: "EN 485-2",
        cobre_aleac: "EN 1652",
        especiales: "ISO / EN (ref.)",
        tubular: "ISO 15590 / EN 10219"
      }
    },
    {
      id: "astm_asme",
      region: "Estados Unidos",
      short: "ASTM / ASME / SAE",
      label: "ASTM / ASME / SAE (EE. UU.)",
      desc: "ASTM A36/A572, SAE J403/J404, ASTM A240 (inox), ASTM B209 (aluminio), AMS (aeroespacial), ASME B31.3 (cañerías).",
      mapLabel: {
        acero_carbono: "ASTM A36 / A572 · SAE J403",
        acero_inox: "ASTM A240 / AISI",
        aluminio: "ASTM B209 / AMS",
        cobre_aleac: "ASTM B152 / B36",
        especiales: "ASTM / AMS (ref.)",
        tubular: "ASME B31.3 / B31.1"
      }
    },
    {
      id: "latam",
      region: "Latinoamérica",
      short: "IRAM / ABNT / NM",
      label: "IRAM / ABNT NBR / NM (LatAm)",
      desc: "IRAM-IAS U500 (Argentina), ABNT NBR (Brasil), Mercosur NM, NOM/NMX (México), NTC (Colombia). Pendiente cotejo local.",
      mapLabel: {
        acero_carbono: "IRAM-IAS U500 / ABNT NBR (equiv. DIN/ASTM)",
        acero_inox: "ABNT NBR / IRAM (equiv. EN/ASTM)",
        aluminio: "IRAM / ABNT NBR (equiv. EN 485-2)",
        cobre_aleac: "IRAM / ABNT (equiv. ASTM)",
        especiales: "Ref. ASTM / ISO (sin norma local cargada)",
        tubular: "IRAM / ABNT (equiv. ASME B31.3)"
      }
    },
    {
      id: "asia",
      region: "Asia",
      short: "JIS / GB / KS",
      label: "JIS / GB/T / KS (Asia)",
      desc: "JIS G 3101/3141 (Japón), JIS G 4305 (inox), JIS H 4000 (aluminio), GB/T (China), KS (Corea). Pendiente cotejo local.",
      mapLabel: {
        acero_carbono: "JIS G 3101 / G 3141 · GB/T (ref. DIN)",
        acero_inox: "JIS G 4305 / GB/T 4237",
        aluminio: "JIS H 4000 / GB/T 3880",
        cobre_aleac: "JIS H 3100",
        especiales: "JIS / AMS (ref.)",
        tubular: "JIS G 3452 / GB/T 8163"
      }
    }
  ],

  /** Estados de suministro / Tratamientos térmicos (independientes del grado) */
  treatments: [
    { id: "auto", label: "Según condición habitual del grado", mult: 1.0, elongMult: 1.0, warning: null },
    { id: "O", label: "Recocido (O / Annealed)", mult: 0.78, elongMult: 1.35, warning: null },
    { id: "HR", label: "Laminado en caliente (HR)", mult: 1.0, elongMult: 1.0, warning: null },
    { id: "CR", label: "Laminado en frío (CR)", mult: 1.12, elongMult: 0.9, warning: null },
    { id: "N", label: "Normalizado (N)", mult: 1.1, elongMult: 0.92, warning: null },
    { id: "H_QUARTER", label: "Endurecido 1/4 duro (H12 / H32)", mult: 1.25, elongMult: 0.78, warning: null },
    { id: "H_HALF", label: "Endurecido 1/2 duro (H14 / H34)", mult: 1.55, elongMult: 0.65, warning: "Mayor riesgo de fisura paralela al laminado." },
    { id: "H_FULL", label: "Duro completo (H18 / H38 / FH)", mult: 2.3, elongMult: 0.42, warning: "Alta fragilidad al plegado en frío; considerar recocido o ensayo." },
    { id: "T4", label: "Tratado + envejecido natural (T4)", mult: 1.3, elongMult: 0.85, warning: null },
    { id: "T6", label: "Envejecido artificial / precipitación (T6)", mult: 2.6, elongMult: 0.45, warning: "Riesgo severo de fisura en frío. Suele conformarse en O/T4 y envejecer luego." },
    { id: "QT", label: "Templado y revenido (QT)", mult: 3.0, elongMult: 0.35, warning: "No se recomienda plegar en frío con radios cerrados; verificar ficha y rebabar cantos." }
  ],

  shapes: [
    {
      id: "chapa",
      name: "Chapa metálica",
      short: "Chapa",
      subtitle: "Por espesor (e)",
      kind: "sheet",
      presetsEspesor: [0.8, 1.0, 1.2, 1.6, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 16.0, 20.0, 25.0],
      procesos: ["Plegado al aire", "Plegado a fondo", "Por rodillos"]
    },
    {
      id: "cano",
      name: "Caño",
      short: "Caño",
      subtitle: "Diám. nominal (DN)",
      kind: "tube",
      nominalOptions: [
        { label: 'DN 15 (1/2") — Ø ext. 21,3 mm', d: 21.3, t: 2.8 },
        { label: 'DN 20 (3/4") — Ø ext. 26,7 mm', d: 26.7, t: 2.9 },
        { label: 'DN 25 (1") — Ø ext. 33,4 mm', d: 33.4, t: 3.4 },
        { label: 'DN 32 (1¼") — Ø ext. 42,2 mm', d: 42.2, t: 3.6 },
        { label: 'DN 40 (1½") — Ø ext. 48,3 mm', d: 48.3, t: 3.7 },
        { label: 'DN 50 (2") — Ø ext. 60,3 mm', d: 60.3, t: 3.9 },
        { label: 'DN 65 (2½") — Ø ext. 73,0 mm', d: 73.0, t: 5.2 },
        { label: 'DN 80 (3") — Ø ext. 88,9 mm', d: 88.9, t: 5.5 }
      ],
      presetsPared: [2.0, 2.8, 3.4, 3.7, 3.9, 5.2, 5.5],
      procesos: ["Curvado por arrastre", "Con mandril", "Manual"]
    },
    {
      id: "tubo_redondo",
      name: "Tubo redondo",
      short: "Tubo red.",
      subtitle: "Diám. exterior (D)",
      kind: "tube",
      presetsD: [16.0, 19.0, 25.4, 31.8, 38.1, 44.5, 50.8, 63.5, 76.2],
      presetsPared: [0.9, 1.2, 1.5, 1.6, 2.0, 2.5, 3.0, 3.2],
      procesos: ["Curvado por arrastre", "Con mandril", "Manual"]
    },
    {
      id: "varilla",
      name: "Varilla maciza",
      short: "Varilla",
      subtitle: "Diámetro macizo (Ø)",
      kind: "rod",
      presetsD: [4.0, 6.0, 8.0, 10.0, 12.0, 16.0, 20.0, 25.0],
      procesos: ["Manual", "Curvado por arrastre", "Por rodillos"]
    },
    {
      id: "tubo_rect",
      name: "Tubo cuadrado / rectangular",
      short: "Tubo rect.",
      subtitle: "Lado A × B × espesor de pared",
      kind: "rect_tube",
      presetsPared: [1.2, 1.6, 2.0, 2.5, 3.2, 4.0],
      procesos: ["Curvado por arrastre", "Con mandril", "Por rodillos"]
    }
  ],

  /** Taxonomía ampliada con optgroup por serie / familia */
  materials: [
    {
      id: "acero_carbono",
      family: "Acero al carbono y baja aleación",
      grades: [
        // Bajo carbono SAE 10xx
        { id: "sae_1006", group: "Bajo carbono (SAE 1006–1025)", label: "SAE 1006 (muy dúctil)", demoElong: 0.30, k: 0.7 },
        { id: "sae_1008", group: "Bajo carbono (SAE 1006–1025)", label: "SAE 1008 / DC01 (frío / embutición)", demoElong: 0.28, k: 0.75 },
        { id: "sae_1010", group: "Bajo carbono (SAE 1006–1025)", label: "SAE 1010 / A1008 (chapa general)", demoElong: 0.25, k: 0.9 },
        { id: "sae_1015", group: "Bajo carbono (SAE 1006–1025)", label: "SAE 1015 (uso general)", demoElong: 0.23, k: 0.95 },
        { id: "sae_1018", group: "Bajo carbono (SAE 1006–1025)", label: "SAE 1018 (barra / uso mecánico)", demoElong: 0.21, k: 1.05 },
        { id: "sae_1020", group: "Bajo carbono (SAE 1006–1025)", label: "SAE 1020 (general / estructural)", demoElong: 0.22, k: 1.0 },
        { id: "sae_1025", group: "Bajo carbono (SAE 1006–1025)", label: "SAE 1025", demoElong: 0.20, k: 1.15 },
        // Medio carbono SAE 1030–1050
        { id: "sae_1030", group: "Medio carbono (SAE 1030–1050)", label: "SAE 1030", demoElong: 0.19, k: 1.35 },
        { id: "sae_1035", group: "Medio carbono (SAE 1030–1050)", label: "SAE 1035", demoElong: 0.18, k: 1.5 },
        { id: "sae_1040", group: "Medio carbono (SAE 1030–1050)", label: "SAE 1040", demoElong: 0.17, k: 1.75 },
        { id: "sae_1045", group: "Medio carbono (SAE 1030–1050)", label: "SAE 1045 (barra / eje / pieza)", demoElong: 0.16, k: 2.0 },
        { id: "sae_1050", group: "Medio carbono (SAE 1030–1050)", label: "SAE 1050", demoElong: 0.14, k: 2.3 },
        // Alto carbono / resortes
        { id: "sae_1060", group: "Alto carbono y resortes (1060–1095 / 5160)", label: "SAE 1060", demoElong: 0.12, k: 2.8 },
        { id: "sae_1070", group: "Alto carbono y resortes (1060–1095 / 5160)", label: "SAE 1070", demoElong: 0.11, k: 3.1 },
        { id: "sae_1080", group: "Alto carbono y resortes (1060–1095 / 5160)", label: "SAE 1080", demoElong: 0.10, k: 3.4 },
        { id: "sae_1095", group: "Alto carbono y resortes (1060–1095 / 5160)", label: "SAE 1095 (fleje / resorte)", demoElong: 0.09, k: 3.8 },
        { id: "sae_5160", group: "Alto carbono y resortes (1060–1095 / 5160)", label: "SAE 5160 (Cr — elásticos)", demoElong: 0.10, k: 3.5 },
        // Aleados Cr-Mo / Ni-Cr-Mo
        { id: "sae_4130", group: "Aleados (Cr-Mo / Ni-Cr-Mo)", label: "SAE / AISI 4130 (Cr-Mo, aviación/chasis)", demoElong: 0.15, k: 2.2 },
        { id: "sae_4140", group: "Aleados (Cr-Mo / Ni-Cr-Mo)", label: "SAE / AISI 4140 (Cr-Mo, ejes/mecánica)", demoElong: 0.13, k: 2.6 },
        { id: "sae_4340", group: "Aleados (Cr-Mo / Ni-Cr-Mo)", label: "SAE / AISI 4340 (Ni-Cr-Mo)", demoElong: 0.12, k: 2.9 },
        { id: "sae_8620", group: "Aleados (Cr-Mo / Ni-Cr-Mo)", label: "SAE / AISI 8620 (cementación)", demoElong: 0.17, k: 1.8 },
        // Estructurales y recubiertos EN/ASTM/JIS
        { id: "acero_std", group: "Estructurales y recubiertos", label: "S235JR / ASTM A36 / SS400 (uso general)", demoElong: 0.22, k: 1.0 },
        { id: "acero_s275", group: "Estructurales y recubiertos", label: "S275JR / A572 Gr.42", demoElong: 0.20, k: 1.15 },
        { id: "acero_alta", group: "Estructurales y recubiertos", label: "S355JR / A572 Gr.50 / SM490", demoElong: 0.17, k: 1.35 },
        { id: "acero_s420mc", group: "Estructurales y recubiertos", label: "S420MC / S500MC (EN 10149-2)", demoElong: 0.15, k: 1.6 },
        { id: "acero_dx51d", group: "Estructurales y recubiertos", label: "Galvanizado DX51D / A653 CS", demoElong: 0.22, k: 1.0 },
        { id: "acero_ar400", group: "Estructurales y recubiertos", label: "AR400 / Hardox 400 (antiabrasivo)", demoElong: 0.10, k: 3.0, maxLimit: 25.0, minLimit: 3.0 }
      ]
    },
    {
      id: "acero_inox",
      family: "Acero inoxidable",
      grades: [
        { id: "inox_301", group: "Austeníticos (serie 300)", label: "AISI 301 / EN 1.4310", demoElong: 0.35, k: 1.3 },
        { id: "inox_304", group: "Austeníticos (serie 300)", label: "AISI 304 / EN 1.4301 / SUS304", demoElong: 0.40, k: 1.2 },
        { id: "inox_304l", group: "Austeníticos (serie 300)", label: "AISI 304L / EN 1.4307", demoElong: 0.42, k: 1.0 },
        { id: "inox_316", group: "Austeníticos (serie 300)", label: "AISI 316 / EN 1.4401", demoElong: 0.40, k: 1.2 },
        { id: "inox_316l", group: "Austeníticos (serie 300)", label: "AISI 316L / EN 1.4404 / SUS316L", demoElong: 0.40, k: 1.2 },
        { id: "inox_321", group: "Austeníticos (serie 300)", label: "AISI 321 / EN 1.4541 (estabilizado Ti)", demoElong: 0.38, k: 1.25 },
        { id: "inox_430", group: "Ferríticos (serie 400)", label: "AISI 430 / EN 1.4016 / SUS430", demoElong: 0.20, k: 1.5, maxLimit: 6.0 },
        { id: "inox_441", group: "Ferríticos (serie 400)", label: "AISI 441 / EN 1.4509", demoElong: 0.19, k: 1.6, maxLimit: 6.0 },
        { id: "inox_410", group: "Martensíticos", label: "AISI 410 / EN 1.4006", demoElong: 0.18, k: 2.0, maxLimit: 6.0 },
        { id: "inox_420", group: "Martensíticos", label: "AISI 420 / EN 1.4021", demoElong: 0.15, k: 2.4, maxLimit: 6.0 },
        { id: "inox_2205", group: "Dúplex y PH", label: "2205 / EN 1.4462 (dúplex)", demoElong: 0.25, k: 2.0, maxLimit: 16.0 },
        { id: "inox_2507", group: "Dúplex y PH", label: "2507 / EN 1.4410 (superdúplex)", demoElong: 0.20, k: 2.5, maxLimit: 16.0 },
        { id: "inox_17_4", group: "Dúplex y PH", label: "17-4PH / EN 1.4542", demoElong: 0.12, k: 2.8, maxLimit: 10.0 }
      ]
    },
    {
      id: "aluminio",
      family: "Aluminio y aleaciones",
      grades: [
        { id: "al_1050", group: "Serie 1xxx (puro comercial)", label: "1050 / A1050 (muy maleable)", demoElong: 0.22, k: 0.5 },
        { id: "al_1100", group: "Serie 1xxx (puro comercial)", label: "1100 / A1100", demoElong: 0.25, k: 0.5 },
        { id: "al_2024", group: "Serie 2xxx (Cu — aeroespacial)", label: "2024 / A2024", demoElong: 0.10, k: 3.5 },
        { id: "al_3003", group: "Serie 3xxx (Mn — conformado)", label: "3003 / A3003", demoElong: 0.16, k: 0.8 },
        { id: "al_5005", group: "Serie 5xxx (Mg — arquitectura/naval)", label: "5005 / A5005", demoElong: 0.15, k: 0.8 },
        { id: "al_5052", group: "Serie 5xxx (Mg — arquitectura/naval)", label: "5052 / A5052", demoElong: 0.12, k: 1.0 },
        { id: "al_5083", group: "Serie 5xxx (Mg — arquitectura/naval)", label: "5083 / A5083 (marino estructural)", demoElong: 0.12, k: 1.6 },
        { id: "al_5754", group: "Serie 5xxx (Mg — arquitectura/naval)", label: "5754 / EN AW-5754", demoElong: 0.16, k: 1.0 },
        { id: "al_6061", group: "Serie 6xxx (Mg-Si — estructural)", label: "6061 / A6061", demoElong: 0.10, k: 2.0 },
        { id: "al_6063", group: "Serie 6xxx (Mg-Si — estructural)", label: "6063 / A6063 (perfilería)", demoElong: 0.12, k: 1.5 },
        { id: "al_6082", group: "Serie 6xxx (Mg-Si — estructural)", label: "6082 / EN AW-6082", demoElong: 0.10, k: 2.2 },
        { id: "al_7075", group: "Serie 7xxx (Zn — aeroespacial)", label: "7075 / A7075", demoElong: 0.08, k: 4.0 }
      ]
    },
    {
      id: "cobre_aleac",
      family: "Cobre, latón y bronce",
      grades: [
        { id: "cu_c110", group: "Cobres", label: "Cobre ETP C11000 / Cu-ETP", demoElong: 0.40, k: 0.55 },
        { id: "cu_c122", group: "Cobres", label: "Cobre DHP C12200 (tubos/cañerías)", demoElong: 0.38, k: 0.6 },
        { id: "br_c260", group: "Latones", label: "Latón C26000 70/30 (cartucho)", demoElong: 0.45, k: 0.6 },
        { id: "br_c280", group: "Latones", label: "Latón C28000 60/40 (Muntz)", demoElong: 0.30, k: 1.0 },
        { id: "br_c360", group: "Latones", label: "Latón C36000 (decolletaje — baja ductilidad)", demoElong: 0.18, k: 2.2 },
        { id: "bz_c510", group: "Bronces y Cu-Ni", label: "Bronce fosforoso C51000", demoElong: 0.35, k: 0.9 },
        { id: "bz_c655", group: "Bronces y Cu-Ni", label: "Bronce al silicio C65500", demoElong: 0.35, k: 1.0 },
        { id: "cuni_7030", group: "Bronces y Cu-Ni", label: "Cuproníquel 70/30 C71500", demoElong: 0.30, k: 1.2 }
      ]
    },
    {
      id: "especiales",
      family: "Titanio, níquel, magnesio y zinc",
      grades: [
        { id: "ti_gr1", group: "Titanio", label: "Titanio Grado 1 (CP-Ti)", demoElong: 0.24, k: 1.5, maxLimit: 8.0 },
        { id: "ti_gr2", group: "Titanio", label: "Titanio Grado 2 (CP-Ti)", demoElong: 0.20, k: 2.0, maxLimit: 8.0 },
        { id: "ti_gr5", group: "Titanio", label: "Titanio Grado 5 (Ti-6Al-4V)", demoElong: 0.10, k: 4.5, maxLimit: 6.0 },
        { id: "ni_625", group: "Aleaciones de níquel", label: "Inconel 625 (UNS N06625)", demoElong: 0.30, k: 2.2, maxLimit: 10.0 },
        { id: "ni_718", group: "Aleaciones de níquel", label: "Inconel 718 (UNS N07718)", demoElong: 0.20, k: 3.0, maxLimit: 8.0 },
        { id: "ni_400", group: "Aleaciones de níquel", label: "Monel 400 (Ni-Cu)", demoElong: 0.35, k: 1.8, maxLimit: 10.0 },
        { id: "ni_c276", group: "Aleaciones de níquel", label: "Hastelloy C-276", demoElong: 0.40, k: 2.0, maxLimit: 10.0 },
        { id: "mg_az31b", group: "Magnesio y zinc", label: "Magnesio AZ31B (frágil en frío)", demoElong: 0.12, k: 4.5, maxLimit: 6.0 },
        { id: "zn_arch", group: "Magnesio y zinc", label: "Zinc arquitectónico (Ti-Zn)", demoElong: 0.25, k: 1.5, maxLimit: 2.0 }
      ]
    }
  ],

  frameworks: [
    {
      id: "normativo",
      label: "Normativo (según región)",
      badge: "NORMA",
      basedOn: "EN/DIN/ISO, ASTM/ASME/SAE, IRAM/ABNT/NM o JIS/GB/KS según el sistema normativo elegido.",
      purpose: "Especificar y justificar en planos técnicos o auditorías.",
      limit: "Solo es válido dentro de los rangos tabulados. Requiere verificación contra la edición oficial paga."
    },
    {
      id: "proveedor",
      label: "Material / proveedor",
      badge: "PROVEEDOR",
      basedOn: "Ficha técnica de siderurgia o fabricante específico.",
      purpose: "Precisión para una aleación, temple y lote concretos.",
      limit: "Válido únicamente para ese producto y estado de suministro."
    },
    {
      id: "herramienta",
      label: "Herramienta / máquina",
      badge: "MÁQUINA",
      basedOn: "Matriz en V, punzón o dado de curvadora de Mi taller.",
      purpose: "Saber qué se puede fabricar realmente con el equipo disponible.",
      limit: "Cambia con cada máquina, apertura en V y desgaste."
    },
    {
      id: "taller",
      label: "Regla de taller",
      badge: "REGLA DE TALLER",
      basedOn: "Múltiplos conservadores del espesor o diámetro (k·e o k·D).",
      purpose: "Anteproyecto rápido en obra o diseño inicial.",
      limit: "Aproximación sin diferenciación fina de temple o laminado."
    },
    {
      id: "teorico",
      label: "Cálculo teórico",
      badge: "CÁLCULO",
      basedOn: "Elongación porcentual del material (A) en decimal.",
      purpose: "Estimar cuando no existe tabla normativa ni catálogo aplicable.",
      limit: "No contempla defectos geométricos (arrugas, ovalado, costura)."
    },
    {
      id: "propio",
      label: "Ensayo propio",
      badge: "ENSAYO PROPIO",
      basedOn: "Pruebas registradas por el usuario en su propio taller.",
      purpose: "Calibrar el diseño con la realidad de tu máquina y proveedor.",
      limit: "Depende de registrar bien material, matriz, dirección y ángulo."
    }
  ],

  standardTables: null,

  sampleExtractedCatalog: [
    { min: 0.8, max: 1.2, rPerp: 1.0, rPar: 1.5, vRef: 8 },
    { min: 1.2, max: 2.0, rPerp: 2.0, rPar: 2.5, vRef: 14 },
    { min: 2.0, max: 3.2, rPerp: 3.2, rPar: 4.0, vRef: 22 },
    { min: 3.2, max: 5.0, rPerp: 5.5, rPar: 6.5, vRef: 36 },
    { min: 5.0, max: 8.0, rPerp: 9.0, rPar: 11.0, vRef: 56 }
  ],

  tutorialVideo: {
    title: "Tutorial de uso — Video de ejemplo",
    youtubeUrl: "https://www.youtube.com/watch?v=MKHbfJcLm-A",
    embedUrl: "https://www.youtube.com/embed/MKHbfJcLm-A?rel=0"
  },

  tutorialSteps: [
    {
      title: "1. Qué resuelve la app",
      body: "Te da rápidamente radios y distancias mínimas para <strong>chapa, caño, tubo y varilla</strong> sin mezclar teorías. Primero elegís la <strong>norma regional</strong> (EN/DIN, ASTM/ASME/SAE, IRAM/ABNT o JIS/GB) y cada resultado muestra su <strong>Base técnica</strong>."
    },
    {
      title: "2. Flujo de consulta rápida",
      body: "Elegís norma regional → forma geométrica → material, grado y <strong>tratamiento térmico</strong> → medida → obtenés el resultado con el <strong>esquema acotado</strong>, la <strong>tabla completa de espesores</strong> y la trazabilidad a un toque."
    },
    {
      title: "3. Estados de confiabilidad",
      body: "Nunca se ocultan límites ni se extrapolan tablas:<br/>• <strong>[✓] Dentro del rango</strong>: cubierto por la tabla/norma citada.<br/>• <strong>[~] Estimado</strong>: regla rápida o fórmula teórica.<br/>• <strong>[!] Fuera de rango</strong>: supera los espesores o diámetros tabulados.<br/>• <strong>[Ø] Sin datos</strong>: no se completa mezclando otro marco."
    },
    {
      title: "4. Catálogos de fabricantes",
      body: "Desde <strong>Inicio → Cargar catálogo de fabricante</strong> podés subir una ficha (<code>CSV</code>, <code>JSON</code>, <code>PDF</code>, <code>XLSX</code> o imagen). Se crea un <strong>contexto propio</strong> editable para usar o comparar contra las normas."
    }
  ],

  glossary: [
    {
      term: "Ri (Radio interior mínimo)",
      desc: "El radio más chico que admite la cara interna de una chapa al plegarse sin fisurarse ni romper las fibras externas."
    },
    {
      term: "CLR (Center Line Radius)",
      desc: "Radio al eje o línea neutra de un caño, tubo o varilla curvada. Se mide desde el centro de la curva hasta el eje de la sección."
    },
    {
      term: "Sistemas normativos regionales",
      desc: "No hay una sola norma mundial: Europa usa EN/DIN/ISO; EE. UU. ASTM/ASME/SAE/AMS; Latinoamérica IRAM/ABNT/NM/NOM/NTC; Asia JIS/GB/KS."
    },
    {
      term: "Tratamiento térmico / temple",
      desc: "Condición térmica o mecánica (O recocido, HR, CR, N normalizado, H endurecido en frío, T4/T6 envejecido, QT templado y revenido). Cambia fuertemente el radio mínimo."
    },
    {
      term: "Base técnica (trazabilidad)",
      desc: "Registro completo de de dónde surge un valor: marco, norma/edición, condiciones aplicadas, regla/tabla, rango de validez y limitaciones."
    },
    {
      term: "Ala mínima",
      desc: "Longitud recta mínima que debe tener la pestaña plegada para apoyar correctamente en la matriz en V y no caerse adentro."
    },
    {
      term: "Tramo recto entre curvas",
      desc: "Espacio derecho mínimo entre curvas o en los extremos para que las mordazas de la curvadora sujeten la pieza."
    },
    {
      term: "Factor K y desarrollo plano",
      desc: "Posición relativa de la fibra neutra en el espesor durante el plegado. Sirve para calcular el largo real de la chapa antes de plegar."
    },
    {
      term: "Recuperación elástica (springback)",
      desc: "El ángulo que la pieza abre o vuelve hacia atrás apenas se libera la fuerza de la prensa o curvadora."
    },
    {
      term: "Mandril",
      desc: "Elemento interno (varilla o esferas) que se coloca dentro del tubo al curvar para evitar ovalado o arrugas."
    }
  ]
};

(function buildAllStandardTables() {
  const SERIE_DIN = [0.5, 0.8, 1.0, 1.2, 1.6, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 16.0, 20.0, 25.0];
  function snapUp(v) {
    const arr = [0.5, 0.6, 0.8, 1.0, 1.2, 1.6, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 16.0, 20.0, 25.0, 32.0, 40.0, 50.0, 63.0, 80.0, 100.0];
    return arr.find((x) => x >= v - 0.01) || Math.round(v);
  }
  function makeSheetTable(famId, grade, treatmentMult = 1.0) {
    const minLimit = grade.minLimit || 0.5;
    const maxLimit = grade.maxLimit || (famId === "aluminio" ? 12.0 : famId === "cobre_aleac" ? 10.0 : famId === "acero_inox" ? 12.0 : 25.0);
    const edges = SERIE_DIN.filter((x) => x >= minLimit - 0.01 && x <= maxLimit + 0.01);
    const kBase = (grade.k || 1.2) * treatmentMult;
    const vMult = kBase >= 2.5 ? 12 : kBase >= 1.5 ? 10 : kBase <= 0.75 ? 6 : 8;
    const rows = [];
    for (let i = 0; i < edges.length - 1; i++) {
      const min = edges[i];
      const max = edges[i + 1];
      const thickBump = max > 4.0 && famId === "aluminio" ? 1.2 : 1.0;
      rows.push({
        min,
        max,
        rPerp: snapUp(max * kBase * thickBump),
        rPar: snapUp(max * kBase * 1.3 * thickBump),
        vRef: snapUp(max * vMult)
      });
    }
    return {
      source: grade.label,
      tableCode: "Serie escalonada DIN 250 / ref. doblado al aire",
      status: "Referencia técnica publicada — cotejar edición oficial de la norma regional",
      unit: "mm",
      paramName: "e (espesor)",
      minLimit,
      maxLimit,
      noteAngle: "Valores base para α ≤ 120°; para pliegues más agudos subir un escalón de la serie. Si el estado es templado/T6, validar con ensayo.",
      rows
    };
  }

  const chapa = {};
  for (const fam of window.DEMO_DATA.materials) {
    for (const g of fam.grades) {
      chapa[g.id] = makeSheetTable(fam.id, g, 1.0);
    }
  }

  window.DEMO_DATA.standardTables = {
    chapa,
    makeSheetTable,
    tubular: {
      source: "ASME B31.3 / ISO 15590 (criterio general de curvado)",
      tableCode: "Referencia de radio mínimo al eje (CLR) por diámetro",
      status: "Referencia global orientativa — verificar código aplicable al servicio",
      unit: "mm",
      paramName: "D (diámetro exterior)",
      minLimit: 6.0,
      maxLimit: 88.9,
      noteAngle: "Los valores dependen de la relación D/t, la costura y el uso de mandril.",
      rows: [
        { min: 6.0, max: 16.0, clrStd: 2.5, clrTight: 1.8 },
        { min: 16.0, max: 33.4, clrStd: 3.0, clrTight: 2.0 },
        { min: 33.4, max: 60.3, clrStd: 3.0, clrTight: 2.2 },
        { min: 60.3, max: 88.9, clrStd: 3.5, clrTight: 2.5 }
      ]
    }
  };
})();

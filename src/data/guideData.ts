/**
 * Texts of the guide, tooltips and notices. NO JSX.
 * Yearly values come from ./taxParameters and the worked examples from the engine.
 */
import {
  BFC_CATEGORIES,
  BPC_VALUE,
  BPS,
  CAJA_RATE_BY_YEAR,
  DEFAULT_CAJA_CATEGORY,
  DIVIDEND_TAX_RATE,
  FONASA,
  FONASA_MINIMUM,
  IRAE_RATE,
  IRPF_BRACKETS,
  IRPF_DEDUCTIONS,
  NOTIONAL_INCOME_SHARE,
  SAS_FONASA_AMOUNTS,
  SAS_MIN_BFC,
  SOLIDARITY_FUND,
  TAX_YEAR,
  UNIPERSONAL_MIN_BFC,
  VAT_RATE,
} from './taxParameters';
import { calculateNet, compareRegimes, type TaxCalculationInput, type TaxRegime } from '../utils/taxCalculator';
import { formatMoney, formatPercent, formatPesos } from '../utils/format';

export type { TaxRegime };

export interface StructureDimensions {
  tributacion: string;
  costos: string;
  salud: string;
  jubilacion: string;
  riesgo: string;
  escalabilidad: string;
  optimizacionFiscal: string;
}

export interface StructureData {
  regime: TaxRegime;
  name: string;
  description: string;
  dimensions: StructureDimensions;
  pros: string[];
  cons: string[];
}

export interface ComparisonTableRow {
  id: string;
  label: string;
  /** Values in order: Unipersonal, SAS+Caja, SAS+BPS */
  values: [string, string, string];
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface GuideSection {
  id: string;
  title: string;
  content: string;
  /** Official pages; sections about the app have none */
  source?: SourceLink[];
  category: 'impuestos' | 'simulacion';
}

// ============================================
// EXAMPLES — computed by the engine
// ============================================

const percent = (ratio: number) => formatPercent(ratio, 'es');
const pesos = (amount: number) => formatPesos(amount, 'es');

export const EXAMPLE_RATE = 40;
export const EXAMPLE_INCOMES = [3000, 5000, 8000];
export const EXAMPLE_INPUT: Omit<TaxCalculationInput, 'incomeUsd' | 'regime'> = {
  exchangeRate: EXAMPLE_RATE,
  clientType: 'exterior',
  useAccountant: false,
  useEscribana: false,
  useFacturacion: false,
  year: TAX_YEAR,
};
const example = (incomeUsd: number, input: Partial<TaxCalculationInput> = {}) =>
  calculateNet({ ...EXAMPLE_INPUT, regime: 'unipersonal', incomeUsd, ...input });

/** The engine results quoted in the texts of both languages */
export const exampleFigures = {
  unipersonalRetirement: example(1).bpsAmount!,
  sasRetirement: example(1, { regime: 'sas-sin-caja' }).bpsAmount!,
  caja: example(1, { regime: 'sas-con-caja' }).cajaProfesional,
  family: example(5000, { family: { hasSpouse: true, childrenCount: 2, disabledChildrenCount: 0, graduationYear: 0 } }),
  /** Monthly net of each regime, in the order of comparisonColumns */
  nets: EXAMPLE_INCOMES.map((incomeUsd) => compareRegimes({ ...EXAMPLE_INPUT, incomeUsd }).map((r) => r.netUyu)),
};

const RETIREMENT_RATE = BPS.retirementRate + BPS.frlRate;
const unipersonalRetirement = pesos(exampleFigures.unipersonalRetirement);
const sasRetirement = pesos(exampleFigures.sasRetirement);
const caja = pesos(exampleFigures.caja);

const notionalShare = percent(NOTIONAL_INCOME_SHARE);
const retirementText = `${percent(BPS.retirementRate)} + ${percent(BPS.frlRate)} FRL`;
const inPesos = (bpc: number) => pesos(Math.round(bpc * BPC_VALUE));
const cajaRates = [...CAJA_RATE_BY_YEAR]
  .reverse()
  .map(({ fromYear, rate }) => `${percent(rate)} en ${fromYear}`)
  .join(', ');
const childDeductionText = (bpcPerYear: number) =>
  `${bpcPerYear} BPC al año (${pesos((bpcPerYear * BPC_VALUE) / 12)} por mes)`;
const bracketLines = IRPF_BRACKETS.map(({ limitBpc, rate }, index) => {
  const from = index === 0 ? 0 : IRPF_BRACKETS[index - 1].limitBpc;
  const range = limitBpc === Infinity ? `Más de ${from} BPC` : `${from} a ${limitBpc} BPC`;
  return `${range}: ${percent(rate)}`;
});
const fonasaLines = [
  `Base de hasta ${FONASA.lowIncomeLimitBpc} BPC: ${percent(FONASA.low.base)}, o ${percent(FONASA.low.spouse)} con cónyuge`,
  `Base mayor: ${percent(FONASA.high.base)}; con hijos ${percent(FONASA.high.children)}; con cónyuge ${percent(FONASA.high.spouse)}; con cónyuge e hijos ${percent(FONASA.high.spouseAndChildren)}`,
  'El recargo por hijos es único: no depende de cuántos sean ni de si tienen discapacidad',
  `Mínimo de ${pesos(FONASA_MINIMUM)} por mes, salvo que tengas cobertura FONASA por otra actividad`,
];
const sasFonasaText = `${pesos(SAS_FONASA_AMOUNTS.base)} sin cónyuge ni hijos, ${pesos(SAS_FONASA_AMOUNTS.children)} con hijos, ${pesos(SAS_FONASA_AMOUNTS.spouse)} con cónyuge y ${pesos(SAS_FONASA_AMOUNTS.spouseAndChildren)} con cónyuge e hijos`;

export const IRAE_EXEMPTION_CONDITION =
  'Solo para servicios de desarrollo de software, con más del 50% de los costos directos en Uruguay y declaración jurada.';

// ============================================
// STRUCTURE DATA — 7 Dimensions × 3 Regimes
// ============================================

const dividendsText = `IRPF del ${percent(DIVIDEND_TAX_RATE)} sobre los dividendos que provienen de renta gravada`;
const iraeText = `IRAE ${percent(IRAE_RATE)} sobre los ingresos menos los gastos mensuales deducibles; con exoneración total no hay IRAE ni impuesto a los dividendos`;
const sasCons = [
  'Más trámites que una Unipersonal: la sociedad tiene sus propias obligaciones formales',
  'La escribana es un pago único que hay que prever aparte del neto mensual',
];

const unipersonalData: StructureData = {
  regime: 'unipersonal',
  name: 'Unipersonal',
  description: 'Trabajo independiente a tu nombre, sin separar el patrimonio personal del de la actividad.',
  dimensions: {
    tributacion: `IVA 0% al exportar y ${percent(VAT_RATE)} a clientes locales. IRPF progresivo sobre el ${notionalShare} de lo facturado, con deducciones. Aportes a BPS y FONASA.`,
    costos: `BPS ${retirementText} sobre la categoría elegida (desde ${unipersonalRetirement} por mes). FONASA sobre el ${notionalShare} de lo facturado (desde ${pesos(FONASA_MINIMUM)}). Contador y facturación si los contratás.`,
    salud: 'Cobertura FONASA. La tasa depende de lo facturado, de si tenés cónyuge a cargo y de si tenés hijos.',
    jubilacion: `BPS, sobre una categoría ficta de ${UNIPERSONAL_MIN_BFC} a ${BFC_CATEGORIES[BFC_CATEGORIES.length - 1]} BFC que no depende de lo facturado.`,
    riesgo: 'Responsabilidad ilimitada: tu patrimonio personal responde por las deudas de la actividad.',
    escalabilidad: 'Limitada: no permite incorporar socios.',
    optimizacionFiscal:
      'El IRPF es progresivo, así que la carga crece con el ingreso. Se deducen aportes, FONASA, Fondo de Solidaridad e hijos.',
  },
  pros: ['Administración simple', 'Sin costos societarios', 'Aportes jubilatorios que no crecen con lo facturado'],
  cons: [
    'Responsabilidad ilimitada: tus bienes personales están en riesgo',
    'No permite socios',
    'IRPF progresivo: a mayor ingreso, mayor tasa marginal',
  ],
};

const sasCajaData: StructureData = {
  regime: 'sas-con-caja',
  name: 'SAS + Caja Profesional',
  description: 'Sociedad por acciones simplificada con aportes del profesional a la Caja Profesional.',
  dimensions: {
    tributacion: `IVA 0% al exportar y ${percent(VAT_RATE)} local. ${iraeText}. ${dividendsText}.`,
    costos: `Caja Profesional sobre el sueldo ficto de tu categoría (categoría ${DEFAULT_CAJA_CATEGORY} en ${TAX_YEAR}: ${caja} por mes). Contador, facturación y escribana (pago único).`,
    salud: 'El simulador no calcula FONASA en este régimen ni incluye el costo de una cobertura médica.',
    jubilacion: `Caja Profesional. Tasa: ${cajaRates}. No depende de lo facturado.`,
    riesgo: 'Responsabilidad limitada: separa tu patrimonio personal del de la sociedad.',
    escalabilidad: 'Permite socios.',
    optimizacionFiscal: `IRAE ${percent(IRAE_RATE)} más dividendos en lugar de IRPF progresivo. Conviene comparar con tus números.`,
  },
  pros: ['Responsabilidad limitada', 'Permite socios', 'La Caja no crece con lo facturado'],
  cons: [...sasCons, 'La cobertura médica no está incluida en el cálculo'],
};

const sasBpsData: StructureData = {
  regime: 'sas-sin-caja',
  name: 'SAS + BPS (sin Caja)',
  description: 'Sociedad por acciones simplificada en la que el administrador aporta a BPS.',
  dimensions: {
    tributacion: `IVA 0% al exportar y ${percent(VAT_RATE)} local. ${iraeText}. ${dividendsText}.`,
    costos: `BPS del administrador: ${retirementText} sobre ${SAS_MIN_BFC} BFC como mínimo (${sasRetirement} por mes), más un FONASA fijo según la familia. Contador, facturación y escribana (pago único).`,
    salud: `FONASA de monto fijo (estimación por analogía): ${sasFonasaText}.`,
    jubilacion: `BPS, sobre una categoría ficta de al menos ${SAS_MIN_BFC} BFC.`,
    riesgo: 'Responsabilidad limitada: separa tu patrimonio personal del de la sociedad.',
    escalabilidad: 'Permite socios.',
    optimizacionFiscal: `IRAE ${percent(IRAE_RATE)} más dividendos en lugar de IRPF progresivo. Conviene comparar con tus números.`,
  },
  pros: ['Responsabilidad limitada', 'Permite socios', 'Aportes que no crecen con lo facturado'],
  cons: sasCons,
};

export const structureDataList: StructureData[] = [unipersonalData, sasCajaData, sasBpsData];

// ============================================
// COMPARISON TABLE
// ============================================

export const comparisonColumns: { key: TaxRegime; label: string }[] = [
  { key: 'unipersonal', label: 'Unipersonal' },
  { key: 'sas-con-caja', label: 'SAS + Caja' },
  { key: 'sas-sin-caja', label: 'SAS + BPS' },
];

export const comparisonTableRows: ComparisonTableRow[] = [
  { id: 'responsabilidad-limitada', label: 'Responsabilidad limitada', values: ['No', 'Sí', 'Sí'] },
  { id: 'jubilacion', label: 'Jubilación', values: ['BPS', 'Caja Profesional', 'BPS'] },
  { id: 'fonasa', label: 'FONASA', values: ['Según lo facturado', 'No se calcula', 'Monto fijo'] },
  { id: 'renta', label: 'Impuesto a la renta', values: ['IRPF', 'IRAE + dividendos', 'IRAE + dividendos'] },
  { id: 'fondo', label: 'Fondo de Solidaridad', values: ['Se calcula', 'No se calcula', 'No se calcula'] },
  { id: 'complejidad', label: 'Complejidad', values: ['Baja', 'Media / Alta', 'Media / Alta'] },
];

// ============================================
// EXAMPLES BY INCOME
// ============================================

export interface IncomeExample {
  incomeRange: string;
  /** Monthly net of each regime, in the order of comparisonColumns */
  nets: string[];
}

export const incomeExamplesNote = `Neto mensual con dólar a $${EXAMPLE_RATE}, cliente del exterior, sin familia a cargo, sin gastos, categorías por defecto y sin exoneración de IRAE (${TAX_YEAR}). Las cifras de SAS y Caja son estimaciones a confirmar con un contador.`;

export const incomeRules: IncomeExample[] = EXAMPLE_INCOMES.map((incomeUsd, i) => ({
  incomeRange: `${formatMoney(incomeUsd, 'USD', 'es')} por mes`,
  nets: exampleFigures.nets[i].map(pesos),
}));

// ============================================
// IMPORTANT CONSIDERATIONS (Caveats)
// ============================================

export interface ImportantConsideration {
  id: string;
  title: string;
  content: string;
}

export const importantConsiderations: ImportantConsideration[] = [
  {
    id: 'software-exonerado',
    title: '"Software exonerado" NO significa "sin impuestos"',
    content: `La exoneración total de IRAE no es automática. ${IRAE_EXEMPTION_CONDITION} Además, los aportes se siguen pagando. Confirmá tu caso con un contador.`,
  },
  {
    id: 'caja-profesional',
    title: 'Caja Profesional: tasa en aumento y dudas abiertas',
    content: `La tasa sube por etapas (${cajaRates}). No encontramos una respuesta oficial sobre si un ingeniero en software o un egresado de IT debe aportar a la Caja: consultalo con un contador.`,
  },
  {
    id: 'aproximaciones',
    title: 'Qué cifras son aproximadas',
    content:
      'La categoría mínima de BPS: BPS toma el mayor valor entre la categoría y «la remuneración percibida». El FONASA del administrador de una SAS se aplica por analogía con la tabla de Industria y Comercio. La Caja Profesional se calcula con los sueldos fictos de enero de 2025. Confirmalas con un contador.',
  },
  {
    id: 'no-incluido',
    title: 'Lo que el simulador no incluye',
    content:
      'No calcula IRAE ficto, IRAE mínimo ni Impuesto al Patrimonio. En las SAS los aportes no se descuentan de la base del IRAE: es un criterio conservador sin confirmar.',
  },
];

// ============================================
// GUIDE INTRO CONTENT
// ============================================

export const guideIntroContent =
  'Un contractor IT es un profesional independiente que presta servicios de tecnología a empresas, muchas veces del exterior.\n\n' +
  'A diferencia de un empleado en relación de dependencia, el contractor:\n' +
  '• No tiene vínculo de dependencia\n' +
  '• Factura los servicios que presta\n' +
  '• Es responsable de sus aportes\n\n' +
  'En Uruguay puede trabajar como:\n' +
  '• Unipersonal\n' +
  '• SAS (sociedad por acciones simplificada)\n\n' +
  'La exportación de servicios tributa IVA a tasa 0%.';

export const guideIntroSource: SourceLink[] = [
  { label: 'BPS - Aporte jubilatorio', url: 'https://www.bps.gub.uy/10305/aporte-jubilatorio.html' },
];

// ============================================
// GUIDE SECTIONS
// ============================================

const bullets = (lines: string[]) => lines.map((line) => `• ${line}`).join('\n');

const fonasaSource: SourceLink = {
  label: 'BPS - Contribuciones especiales de seguridad social',
  url: 'https://www.bps.gub.uy/bps/file/24270/1/tributacion-y-recaudacion-de-contribuciones-especiales-de-seguridad-social.pdf',
};
const irpfSource: SourceLink = {
  label: 'DGI - Simulador IRPF bimestral no dependiente 2026',
  url: 'https://www.gub.uy/direccion-general-impositiva/politicas-y-gestion/simulador-irpf-bimestral-dependiente-2026-0',
};

export const guideSections: GuideSection[] = [
  {
    id: 'bps',
    title: 'BPS (Banco de Previsión Social)',
    category: 'impuestos',
    content:
      `Aportes jubilatorios: ${retirementText} (${percent(RETIREMENT_RATE)} en total) sobre una categoría ficta medida en BFC, no sobre lo que facturás.\n\n` +
      bullets([
        `Unipersonal: desde ${UNIPERSONAL_MIN_BFC} BFC, ${unipersonalRetirement} por mes`,
        `SAS sin Caja: desde ${SAS_MIN_BFC} BFC, ${sasRetirement} por mes`,
        `SAS con Caja: aporte a la Caja Profesional en lugar de BPS; categoría ${DEFAULT_CAJA_CATEGORY} en ${TAX_YEAR}: ${caja}`,
        `Categorías: ${BFC_CATEGORIES.join(', ')} BFC`,
      ]) +
      '\n\nConfirmá con un contador la categoría mínima: BPS toma el mayor valor entre la categoría y «la remuneración percibida».',
    source: [{ label: 'BPS - Industria y Comercio', url: 'https://www.bps.gub.uy/6665/industria-y-comercio.html' }],
  },
  {
    id: 'fonasa',
    title: 'FONASA (Fondo Nacional de Salud)',
    category: 'impuestos',
    content:
      `Unipersonal: la base es el ${notionalShare} de lo facturado sin IVA.\n\n` +
      bullets(fonasaLines) +
      `\n\nSAS sin Caja: monto fijo para el administrador, ${sasFonasaText}. Se aplica por analogía y es una estimación.\n\n` +
      `Ejemplo: Unipersonal que factura US$ 5.000 a $${EXAMPLE_RATE}, con cónyuge y 2 hijos: FONASA ${pesos(exampleFigures.family.fonasaAmount!)}, IRPF ${pesos(exampleFigures.family.irpf)}, neto ${pesos(exampleFigures.family.netUyu)}.`,
    source: [fonasaSource],
  },
  {
    id: 'irpf',
    title: `IRPF — ${IRPF_BRACKETS.length} Tramos Progresivos`,
    category: 'impuestos',
    content:
      `Solo Unipersonal. La escala se aplica por tramos al ${notionalShare} de lo facturado sin IVA:\n\n` +
      bullets(bracketLines) +
      `\n\nDespués se restan las deducciones multiplicadas por ${percent(IRPF_DEDUCTIONS.rate)}, o por ${percent(IRPF_DEDUCTIONS.highIncomeRate)} si el bruto mensual supera ${IRPF_DEDUCTIONS.highIncomeLimitBpc} BPC (${inPesos(IRPF_DEDUCTIONS.highIncomeLimitBpc)}).\n\n` +
      'Deducciones:\n' +
      bullets([
        `Jubilación personal (${percent(BPS.personalRetirementRate)}) y FRL (${percent(BPS.frlRate)}) del sueldo ficto`,
        'FONASA pagado',
        'Fondo de Solidaridad y su adicional',
        `Por hijo: ${childDeductionText(IRPF_DEDUCTIONS.childBpcPerYear)}`,
        `Por hijo con discapacidad: ${childDeductionText(IRPF_DEDUCTIONS.disabledChildBpcPerYear)}`,
      ]),
    source: [irpfSource],
  },
  {
    id: 'irae',
    title: 'IRAE y dividendos (SAS)',
    category: 'impuestos',
    content: `${iraeText}. Además se paga ${dividendsText}.\n\nExoneración total: ${IRAE_EXEMPTION_CONDITION}`,
    source: [
      { label: 'IMPO - Texto Ordenado DGI, Título 4 (IRAE)', url: 'https://www.impo.com.uy/bases/todgi-2023/4-2024' },
      { label: 'IMPO - Texto Ordenado DGI, Título 7 (IRPF)', url: 'https://www.impo.com.uy/bases/todgi-2023/7-2024' },
    ],
  },
  {
    id: 'iva',
    title: 'IVA (Impuesto al Valor Agregado)',
    category: 'impuestos',
    content: bullets([
      'Exportación de servicios: 0%',
      `Clientes locales: ${percent(VAT_RATE)}, que se suma en la factura`,
      'El IVA no se descuenta de tu neto, en ningún régimen',
    ]),
    source: [
      { label: 'IMPO - Texto Ordenado DGI, Título 10 (IVA)', url: 'https://www.impo.com.uy/bases/todgi-2023/10-2024' },
      { label: 'IMPO - Decreto 220/998, artículo 34', url: 'https://www.impo.com.uy/bases/decretos/220-1998/34' },
    ],
  },
  {
    id: 'family',
    title: 'Situación Familiar',
    category: 'impuestos',
    content:
      'Afecta el FONASA (Unipersonal y SAS sin Caja) y las deducciones del IRPF (Unipersonal).\n\n' +
      bullets([
        `FONASA Unipersonal: con base mayor a ${FONASA.lowIncomeLimitBpc} BPC, los hijos suman un recargo único`,
        `IRPF por hijo: ${childDeductionText(IRPF_DEDUCTIONS.childBpcPerYear)}`,
        `IRPF por hijo con discapacidad: ${childDeductionText(IRPF_DEDUCTIONS.disabledChildBpcPerYear)}`,
      ]) +
      '\n\nEn el simulador: en la frase principal elegí cuántos hijos tenés a cargo y "con cónyuge a cargo" o "sin cónyuge a cargo". Los hijos con discapacidad y la cobertura FONASA por otro trabajo están en "Más detalles".',
    source: [fonasaSource, irpfSource],
  },
  {
    id: 'fondo-solidaridad',
    title: 'Fondo de Solidaridad',
    category: 'impuestos',
    content:
      `Se paga desde el año ${SOLIDARITY_FUND.firstYear} de egreso y hasta completar ${SOLIDARITY_FUND.endYear - SOLIDARITY_FUND.firstYear} años de aportes, si el bruto mensual supera ${SOLIDARITY_FUND.minIncomeBpc} BPC (${inPesos(SOLIDARITY_FUND.minIncomeBpc)}). El ingreso solo define si se paga, no cuánto.\n\n` +
      `Monto al año, del año ${SOLIDARITY_FUND.firstYear} al ${SOLIDARITY_FUND.secondStageYear - 1} y desde el ${SOLIDARITY_FUND.secondStageYear}:\n` +
      bullets([
        `Carreras de menos de 4 años: ${SOLIDARITY_FUND.annualBpc.under4.first} y ${SOLIDARITY_FUND.annualBpc.under4.second} BPC`,
        `Carreras de 4 años o más: ${SOLIDARITY_FUND.annualBpc.fourPlus.first} y ${SOLIDARITY_FUND.annualBpc.fourPlus.second} BPC`,
        `Adicional de 5/6 BPC al año: solo carreras de UdelaR de 5 años o más, con bruto mayor a ${SOLIDARITY_FUND.additionalMinIncomeBpc} BPC`,
      ]) +
      '\n\nEl mensual es el anual dividido 12. El simulador lo calcula solo en Unipersonal.',
    source: [{ label: 'IMPO - Ley 16.524, artículo 3', url: 'https://www.impo.com.uy/bases/leyes/16524-1994/3' }],
  },
  {
    id: 'bpc',
    title: 'BPC (Base de Prestaciones y Contribuciones)',
    category: 'impuestos',
    content:
      `Valor ${TAX_YEAR}: ${pesos(BPC_VALUE)}. Varios montos del sistema se definen en BPC:\n\n` +
      bullets([
        'Los tramos del IRPF y el umbral de la tasa de deducciones',
        'El cambio de tasa del FONASA',
        'El Fondo de Solidaridad',
        'Las deducciones por hijos',
      ]) +
      '\n\nEn "Más detalles" podés probar otro valor de la BPC. Si lo dejás vacío, se usa el valor por defecto. Los aportes a BPS se miden en BFC y no cambian con este campo.',
    source: [{ label: 'BPS - Valores actuales', url: 'https://www.bps.gub.uy/bps/valores.jsp?contentid=5478' }],
  },
  {
    id: 'simulacion',
    title: 'Simulación de Ingresos',
    category: 'simulacion',
    content:
      'Completá la frase y, si hace falta, "Más detalles":\n' +
      bullets([
        'Ingreso mensual sin IVA (USD o UYU) y tipo de cambio',
        'Tipo de cliente y régimen',
        'Categoría de BPS o de Caja y cobertura FONASA por otra actividad',
        'Situación familiar, año de graduación y duración de la carrera',
        'Gastos: contador, facturación y escribana (pago único, solo SAS)',
        'Exoneración de IRAE (SAS): sin o total',
      ]) +
      '\n\nVas a ver el neto en USD y UYU, cada impuesto y aporte por separado y qué porcentaje te queda. Se actualiza mientras escribís.',
  },
  {
    id: 'reverse',
    title: 'Simulación Inversa',
    category: 'simulacion',
    content:
      '¿Cuánto necesitás facturar para llevarte un neto específico?\n\n' +
      'Elegí "Quiero cobrar" al principio de la frase y poné el neto que querés (USD o UYU). El simulador busca el menor bruto que alcanza ese neto con las mismas reglas.',
  },
  {
    id: 'compare',
    title: 'Probá otros caminos',
    category: 'simulacion',
    content:
      'Debajo del recibo ves cómo cambia el resultado con otro régimen, un 20% más, un hijo más o un contador. Tocá una opción para aplicarla. Cada régimen incluye:\n' +
      bullets([
        'Unipersonal: BPS, FONASA, IRPF y Fondo de Solidaridad',
        'SAS con Caja: Caja Profesional, IRAE y dividendos',
        'SAS sin Caja: BPS y FONASA del administrador, IRAE y dividendos',
      ]),
  },
];

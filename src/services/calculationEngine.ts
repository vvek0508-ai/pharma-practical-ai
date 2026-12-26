import type { CalculationCategoryId, CalculationResult } from '../types/pharma';

export interface CalculationCategoryMeta {
  id: CalculationCategoryId;
  title: string;
  shortDesc: string;
  formulaTitle: string;
  formulaExpression: string;
  pastelAccent: string;
  sampleProblem: string;
}

export const CALCULATION_CATEGORIES: CalculationCategoryMeta[] = [
  {
    id: 'percentage',
    title: 'Percentage & Ratio Strength',
    shortDesc: '% w/v, % w/w, % v/v & 1:X ratio',
    formulaTitle: 'Percentage Strength (% w/v)',
    formulaExpression: '% w/v = (Grams of solute / mL of solution) × 100',
    pastelAccent: 'hover:bg-pastel-cyan',
    sampleProblem: 'Calculate grams of Dextrose required to prepare 500 mL of 5% w/v solution (and express as ratio strength).',
  },
  {
    id: 'dilution',
    title: 'Dilution & Concentration',
    shortDesc: 'C1V1 = C2V2 stock dilution solver',
    formulaTitle: 'Stock Dilution Equation',
    formulaExpression: 'C₁ × V₁ = C₂ × V₂',
    pastelAccent: 'hover:bg-pastel-lavender',
    sampleProblem: 'How many mL of a 10% w/v stock solution are needed to prepare 500 mL of a 2% w/v solution?',
  },
  {
    id: 'alligation',
    title: 'Alligation',
    shortDesc: 'Alligation alternate for two strengths',
    formulaTitle: 'Alligation Alternate Grid',
    formulaExpression: 'Parts High = (Target − Low) | Parts Low = (High − Target)',
    pastelAccent: 'hover:bg-pastel-green',
    sampleProblem: 'Prepare 600 mL of 40% v/v alcohol using 95% v/v and 20% v/v alcohol stocks.',
  },
  {
    id: 'dose',
    title: 'Dose Calculations',
    shortDesc: "Young's, Clark's, Fried's & BSA rules",
    formulaTitle: "Paediatric Dose (Young's & Clark's)",
    formulaExpression: "Young: [Age / (Age + 12)] × Adult Dose | Clark: (Wt lb / 150) × Adult Dose",
    pastelAccent: 'hover:bg-pastel-yellow',
    sampleProblem: 'Adult dose is 500 mg. Calculate dose for an 8-year-old child (24 kg / 52.9 lb).',
  },
  {
    id: 'isotonicity',
    title: 'Isotonicity Calculations',
    shortDesc: 'NaCl equivalent (E-value) adjustment',
    formulaTitle: 'NaCl Equivalent Method',
    formulaExpression: 'NaCl needed (g) = (0.009 × Volume mL) − (Drug mass g × E)',
    pastelAccent: 'hover:bg-pastel-cyan',
    sampleProblem: 'How much NaCl is needed to make 100 mL of 1% w/v Pilocarpine HCl (E = 0.24) isotonic?',
  },
  {
    id: 'displacement',
    title: 'Displacement Value',
    shortDesc: 'Suppository base weight adjustment',
    formulaTitle: 'Displacement Value Formula',
    formulaExpression: 'Base needed = (N × Mould capacity) − (Total Drug mass / DV)',
    pastelAccent: 'hover:bg-pastel-pink',
    sampleProblem: 'Prepare 12 suppositories (1 g mould) each containing 300 mg Zinc Oxide (DV = 4.7).',
  },
  {
    id: 'molarity',
    title: 'Molarity & Normality',
    shortDesc: 'Solute mass for target M or N',
    formulaTitle: 'Molarity & Normality Mass Equation',
    formulaExpression: 'Mass (g) = (M × MW × Volume mL) / 1000 | N = M × n-factor',
    pastelAccent: 'hover:bg-pastel-cyan',
    sampleProblem: 'Find mass of NaOH (MW 40 g/mol, n=1) needed for 250 mL of 0.1 M solution.',
  },
  {
    id: 'molecular-weight',
    title: 'Molecular Weight',
    shortDesc: 'Chemical formula parser & % mass',
    formulaTitle: 'Formula Molar Mass Sum',
    formulaExpression: 'MW = Σ (Atomic Weight_i × Atom Count_i)',
    pastelAccent: 'hover:bg-pastel-lavender',
    sampleProblem: 'Compute exact molar mass and elemental % composition of Aspirin (C9H8O4) or Ca(OH)2.',
  },
  {
    id: 'pharmacokinetics',
    title: 'Pharmacokinetics',
    shortDesc: 't1/2, Vd, Clearance, Loading Dose',
    formulaTitle: 'First-Order PK Equations',
    formulaExpression: 't₁/₂ = 0.693 / kₑ | Cl = kₑ × Vd | LD = Cp × Vd / F',
    pastelAccent: 'hover:bg-pastel-green',
    sampleProblem: 'Drug has ke = 0.1155 h⁻¹, Vd = 35 L, F = 0.8, target Cp = 10 mg/L.',
  },
  {
    id: 'analysis',
    title: 'Pharmaceutical Analysis',
    shortDesc: 'Beer-Lambert & Titrimetric % Assay',
    formulaTitle: 'Beer-Lambert & Titration Assay',
    formulaExpression: 'C = A / (A₁% × b) | % Assay = (Titre × Factor × 100) / Sample Wt',
    pastelAccent: 'hover:bg-pastel-yellow',
    sampleProblem: 'Absorbance A = 0.480 in 1 cm cell where A(1%, 1cm) = 400. Find concentration.',
  },
];

const ATOMIC_WEIGHTS: Record<string, number> = {
  H: 1.008, He: 4.0026, Li: 6.94, B: 10.81, C: 12.011, N: 14.007, O: 15.999,
  F: 18.998, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06,
  Cl: 35.45, K: 39.098, Ca: 40.078, Fe: 55.845, Cu: 63.546, Zn: 65.38, Br: 79.904,
  Ag: 107.868, I: 126.904, Ba: 137.327, Hg: 200.592, Pb: 207.2, As: 74.922,
};

export function parseMolecularFormula(formula: string): { mw: number; counts: Record<string, number> } {
  const cleaned = formula.trim().replace(/\s+/g, '');
  if (!cleaned) throw new Error('Enter a chemical formula like C9H8O4 or Ca(OH)2.');

  const stack: Array<Record<string, number>> = [{}];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (ch === '(' || ch === '[') {
      stack.push({});
      i += 1;
    } else if (ch === ')' || ch === ']') {
      if (stack.length === 1) throw new Error('Mismatched closing parenthesis.');
      i += 1;
      let numStr = '';
      while (i < cleaned.length && /\d/.test(cleaned[i])) {
        numStr += cleaned[i];
        i += 1;
      }
      const mult = numStr ? Number(numStr) : 1;
      const top = stack.pop()!;
      const cur = stack[stack.length - 1];
      for (const [el, cnt] of Object.entries(top)) {
        cur[el] = (cur[el] || 0) + cnt * mult;
      }
    } else if (/[A-Z]/.test(ch)) {
      let el = ch;
      i += 1;
      while (i < cleaned.length && /[a-z]/.test(cleaned[i])) {
        el += cleaned[i];
        i += 1;
      }
      if (!(el in ATOMIC_WEIGHTS)) {
        throw new Error(`Unsupported element "${el}". Supported: ${Object.keys(ATOMIC_WEIGHTS).join(', ')}`);
      }
      let numStr = '';
      while (i < cleaned.length && /\d/.test(cleaned[i])) {
        numStr += cleaned[i];
        i += 1;
      }
      const cnt = numStr ? Number(numStr) : 1;
      const cur = stack[stack.length - 1];
      cur[el] = (cur[el] || 0) + cnt;
    } else {
      throw new Error(`Unexpected character "${ch}" in formula.`);
    }
  }
  if (stack.length !== 1) throw new Error('Unclosed parenthesis in formula.');
  const counts = stack[0];
  let mw = 0;
  for (const [el, cnt] of Object.entries(counts)) {
    mw += ATOMIC_WEIGHTS[el] * cnt;
  }
  if (mw <= 0) throw new Error('Formula contains no valid atoms.');
  return { mw, counts };
}

export function solveCalculation(
  category: CalculationCategoryId,
  inputs: Record<string, string>,
): CalculationResult {
  const num = (k: string, label: string, allowZero = false): number => {
    const raw = (inputs[k] ?? '').trim();
    const val = Number(raw);
    if (!raw || Number.isNaN(val) || (!allowZero && val <= 0) || (allowZero && val < 0)) {
      throw new Error(`Please enter a valid positive number for ${label}.`);
    }
    return val;
  };

  switch (category) {
    case 'percentage': {
      const pct = num('pct', 'Percentage Strength (%)');
      const vol = num('vol', 'Final Solution Volume (mL)');
      const soluteGrams = (pct * vol) / 100;
      const ratioDenom = 100 / pct;
      return {
        category,
        summaryTitle: 'Solute Required & Ratio Strength',
        primaryValue: `${soluteGrams.toFixed(3)} g  (1 : ${ratioDenom.toFixed(1)})`,
        formulaUsed: 'Solute (g) = (% Strength × Total Volume mL) / 100 | Ratio = 1 : (100 / %)',
        steps: [
          `Given: Percentage strength = ${pct}% w/v, Final volume = ${vol} mL.`,
          `Step 1: Solute mass = (${pct} × ${vol}) / 100 = ${soluteGrams.toFixed(3)} g.`,
          `Step 2: Equivalent ratio strength = 1 : (100 / ${pct}) = 1 : ${ratioDenom.toFixed(2)}.`,
          `Step 3: Dissolve ${soluteGrams.toFixed(3)} g of solute in vehicle and make up volume to ${vol} mL.`,
        ],
        notes: ['For % w/w preparations, measure both solute and vehicle by weight in grams.'],
      };
    }

    case 'dilution': {
      const rawC1 = (inputs.c1 ?? '').trim();
      const rawV1 = (inputs.v1 ?? '').trim();
      const rawC2 = (inputs.c2 ?? '').trim();
      const rawV2 = (inputs.v2 ?? '').trim();
      const isUnk = (s: string) => !s || s.toLowerCase() === 'unknown' || s === '?';
      const unknowns = [
        isUnk(rawC1) ? 'c1' : null,
        isUnk(rawV1) ? 'v1' : null,
        isUnk(rawC2) ? 'c2' : null,
        isUnk(rawV2) ? 'v2' : null,
      ].filter(Boolean) as string[];
      if (unknowns.length !== 1) {
        throw new Error('Leave exactly ONE field empty (or "Unknown") in C1, V1, C2, V2 to solve.');
      }
      const unk = unknowns[0];
      const unit = inputs.unit || 'mL';
      if (unk === 'v1') {
        const c1 = num('c1', 'Stock Concentration (C1)');
        const c2 = num('c2', 'Target Concentration (C2)');
        const v2 = num('v2', 'Final Volume (V2)');
        const v1 = (c2 * v2) / c1;
        const diluent = v2 - v1;
        return {
          category,
          summaryTitle: 'Required Stock Volume (V1)',
          primaryValue: `${v1.toFixed(2)} ${unit}`,
          formulaUsed: 'V₁ = (C₂ × V₂) / C₁',
          steps: [
            `Identify knowns: C₁ = ${c1}%, C₂ = ${c2}%, V₂ = ${v2} ${unit}.`,
            `Apply C₁V₁ = C₂V₂ → V₁ = (${c2} × ${v2}) / ${c1} = ${v1.toFixed(2)} ${unit}.`,
            diluent >= 0
              ? `Diluent needed = V₂ − V₁ = ${v2} − ${v1.toFixed(2)} = ${diluent.toFixed(2)} ${unit}.`
              : `Note: C₂ (${c2}%) exceeds C₁ (${c1}%); concentration rather than dilution is required.`,
          ],
          notes: ['Make up the final volume cleanly to the graduation mark after mixing.'],
        };
      }
      if (unk === 'v2') {
        const c1 = num('c1', 'C1');
        const v1 = num('v1', 'V1');
        const c2 = num('c2', 'C2');
        const v2 = (c1 * v1) / c2;
        return {
          category,
          summaryTitle: 'Final Diluted Volume (V2)',
          primaryValue: `${v2.toFixed(2)} ${unit}`,
          formulaUsed: 'V₂ = (C₁ × V₁) / C₂',
          steps: [
            `Apply C₁V₁ = C₂V₂ → V₂ = (${c1} × ${v1}) / ${c2} = ${v2.toFixed(2)} ${unit}.`,
          ],
          notes: [`Add ${(v2 - v1).toFixed(2)} ${unit} of diluent.`],
        };
      }
      if (unk === 'c2') {
        const c1 = num('c1', 'C1');
        const v1 = num('v1', 'V1');
        const v2 = num('v2', 'V2');
        const c2 = (c1 * v1) / v2;
        return {
          category,
          summaryTitle: 'Resulting Concentration (C2)',
          primaryValue: `${c2.toFixed(3)} %`,
          formulaUsed: 'C₂ = (C₁ × V₁) / V₂',
          steps: [`Apply C₂ = (${c1} × ${v1}) / ${v2} = ${c2.toFixed(3)}%.`],
          notes: ['Verify units of C1 and C2 match (% w/v, mg/mL, or M).'],
        };
      }
      const v1 = num('v1', 'V1');
      const c2 = num('c2', 'C2');
      const v2 = num('v2', 'V2');
      const c1 = (c2 * v2) / v1;
      return {
        category,
        summaryTitle: 'Required Stock Concentration (C1)',
        primaryValue: `${c1.toFixed(3)} %`,
        formulaUsed: 'C₁ = (C₂ × V₂) / V₁',
        steps: [`Apply C₁ = (${c2} × ${v2}) / ${v1} = ${c1.toFixed(3)}%.`],
        notes: [],
      };
    }

    case 'alligation': {
      const high = num('high', 'Higher Concentration (%)');
      const low = num('low', 'Lower Concentration (%)', true);
      const target = num('target', 'Target Concentration (%)');
      const vol = num('vol', 'Total Volume / Mass');
      if (!(low < target && target < high)) {
        throw new Error('Target concentration must lie strictly between Lower and Higher concentrations.');
      }
      const partsHigh = target - low;
      const partsLow = high - target;
      const totalParts = partsHigh + partsLow;
      const volHigh = (partsHigh / totalParts) * vol;
      const volLow = (partsLow / totalParts) * vol;
      return {
        category,
        summaryTitle: 'Alligation Mixture Volumes',
        primaryValue: `${volHigh.toFixed(2)} mL (${high}%) + ${volLow.toFixed(2)} mL (${low}%)`,
        formulaUsed: 'Parts High = Target − Low | Parts Low = High − Target',
        steps: [
          `Higher strength (H) = ${high}%, Lower strength (L) = ${low}%, Desired (R) = ${target}%.`,
          `Parts of ${high}% needed = R − L = ${target} − ${low} = ${partsHigh.toFixed(2)} parts.`,
          `Parts of ${low}% needed = H − R = ${high} − ${target} = ${partsLow.toFixed(2)} parts.`,
          `Total parts = ${totalParts.toFixed(2)}.`,
          `Volume of ${high}% = (${partsHigh.toFixed(2)} / ${totalParts.toFixed(2)}) × ${vol} = ${volHigh.toFixed(2)} mL.`,
          `Volume of ${low}% = (${partsLow.toFixed(2)} / ${totalParts.toFixed(2)}) × ${vol} = ${volLow.toFixed(2)} mL.`,
        ],
        notes: ['For ethanol-water mixtures, mix and allow to cool before final volume adjustment due to contraction.'],
      };
    }

    case 'dose': {
      const adultDose = num('adultDose', 'Adult Dose (mg)');
      const age = num('age', 'Child Age (years)');
      const weightKg = num('weightKg', 'Child Weight (kg)');
      const young = (age / (age + 12)) * adultDose;
      const weightLb = weightKg * 2.20462;
      const clark = (weightLb / 150) * adultDose;
      const dilling = (age / 20) * adultDose;
      return {
        category,
        summaryTitle: "Paediatric Dose Comparison",
        primaryValue: `Young: ${young.toFixed(1)} mg | Clark: ${clark.toFixed(1)} mg`,
        formulaUsed: "Young's: [Age / (Age + 12)] × Adult | Clark's: (Weight lb / 150) × Adult",
        steps: [
          `Adult Dose = ${adultDose} mg, Child Age = ${age} years, Weight = ${weightKg} kg (${weightLb.toFixed(1)} lb).`,
          `Young's Rule (1–12 yrs): (${age} / (${age} + 12)) × ${adultDose} = ${young.toFixed(2)} mg.`,
          `Clark's Rule (Weight-based): (${weightLb.toFixed(1)} / 150) × ${adultDose} = ${clark.toFixed(2)} mg.`,
          `Dilling's Rule (4–20 yrs): (${age} / 20) × ${adultDose} = ${dilling.toFixed(2)} mg.`,
        ],
        notes: ['Always verify against official mg/kg/day or BSA (m²) paediatric monograph limits.'],
      };
    }

    case 'isotonicity': {
      const vol = num('vol', 'Total Volume (mL)');
      const drugPct = num('drugPct', 'Drug Concentration (% w/v)');
      const eVal = num('eVal', 'NaCl Equivalent (E-value)');
      const drugMass = (drugPct * vol) / 100;
      const naclEquivDrug = drugMass * eVal;
      const totalNaclNeeded = 0.009 * vol;
      const naclToAdd = totalNaclNeeded - naclEquivDrug;
      return {
        category,
        summaryTitle: 'NaCl Required for Isotonicity',
        primaryValue: naclToAdd >= 0 ? `${naclToAdd.toFixed(4)} g NaCl` : `Hypertonic (excess ${(Math.abs(naclToAdd)).toFixed(4)} g)`,
        formulaUsed: 'NaCl to add (g) = (0.009 × V) − (Drug mass g × E)',
        steps: [
          `Total NaCl needed for ${vol} mL of 0.9% isotonic saline = 0.009 × ${vol} = ${totalNaclNeeded.toFixed(4)} g.`,
          `Mass of drug in ${vol} mL of ${drugPct}% w/v = ${drugMass.toFixed(4)} g.`,
          `NaCl equivalent contributed by drug = ${drugMass.toFixed(4)} × ${eVal} = ${naclEquivDrug.toFixed(4)} g.`,
          `NaCl to add = ${totalNaclNeeded.toFixed(4)} − ${naclEquivDrug.toFixed(4)} = ${naclToAdd.toFixed(4)} g.`,
        ],
        notes: [
          naclToAdd >= 0
            ? 'Add the calculated NaCl and bring volume to mark with Water for Injection IP.'
            : 'Solution is already hypertonic; no additional NaCl should be added.',
        ],
      };
    }

    case 'displacement': {
      const count = num('count', 'Number of Suppositories');
      const mouldCap = num('mouldCap', 'Mould Capacity (g)');
      const drugPerSuppMg = num('drugMg', 'Drug per Suppository (mg)');
      const dv = num('dv', 'Displacement Value (DV)');
      const totalDrugG = (count * drugPerSuppMg) / 1000;
      const displacedBase = totalDrugG / dv;
      const totalMouldBase = count * mouldCap;
      const baseNeeded = totalMouldBase - displacedBase;
      return {
        category,
        summaryTitle: 'Suppository Base Weight Required',
        primaryValue: `${baseNeeded.toFixed(3)} g base`,
        formulaUsed: 'Base (g) = (N × Mould g) − (Total Drug g / DV)',
        steps: [
          `Total theoretical base capacity = ${count} × ${mouldCap} g = ${totalMouldBase.toFixed(3)} g.`,
          `Total drug mass = ${count} × ${drugPerSuppMg} mg = ${(totalDrugG * 1000).toFixed(1)} mg = ${totalDrugG.toFixed(3)} g.`,
          `Base displaced by drug = ${totalDrugG.toFixed(3)} / ${dv} = ${displacedBase.toFixed(3)} g.`,
          `Actual base weight required = ${totalMouldBase.toFixed(3)} − ${displacedBase.toFixed(3)} = ${baseNeeded.toFixed(3)} g.`,
        ],
        notes: ['In lab dispensing, prepare 1–2 extra suppositories (+10% excess) to compensate for mould/beaker transfer loss.'],
      };
    }

    case 'molarity': {
      const targetM = num('molarity', 'Target Molarity (M, mol/L)');
      const mw = num('mw', 'Molecular Weight (g/mol)');
      const volMl = num('volMl', 'Solution Volume (mL)');
      const nFactor = num('nFactor', 'n-Factor / Valency');
      const massG = (targetM * mw * volMl) / 1000;
      const normality = targetM * nFactor;
      return {
        category,
        summaryTitle: 'Solute Mass & Normality',
        primaryValue: `${massG.toFixed(4)} g  (${normality.toFixed(3)} N)`,
        formulaUsed: 'Mass (g) = (M × MW × V_mL) / 1000 | Normality = Molarity × n',
        steps: [
          `Given: M = ${targetM} mol/L, MW = ${mw} g/mol, Volume = ${volMl} mL, n-factor = ${nFactor}.`,
          `Mass required = (${targetM} × ${mw} × ${volMl}) / 1000 = ${massG.toFixed(4)} g.`,
          `Corresponding Normality = ${targetM} × ${nFactor} = ${normality.toFixed(4)} N.`,
        ],
        notes: ['Standardize volumetric solutions against a primary standard (e.g., KHP for NaOH) before assay.'],
      };
    }

    case 'molecular-weight': {
      const formula = inputs.formula || '';
      const { mw, counts } = parseMolecularFormula(formula);
      const breakdown = Object.entries(counts).map(([el, cnt]) => {
        const mass = ATOMIC_WEIGHTS[el] * cnt;
        const pct = (mass / mw) * 100;
        return `${el} × ${cnt}: ${mass.toFixed(3)} g/mol (${pct.toFixed(2)}%)`;
      });
      return {
        category,
        summaryTitle: `Molar Mass of ${formula.trim()}`,
        primaryValue: `${mw.toFixed(3)} g/mol`,
        formulaUsed: 'MW = Σ (Atomic Weight × Atom Count)',
        steps: ['Elemental breakdown:', ...breakdown],
        notes: ['Uses IUPAC standard atomic weights. Supports nested parentheses like Ca(OH)2 or Al2(SO4)3.'],
      };
    }

    case 'pharmacokinetics': {
      const ke = num('ke', 'Elimination Rate Constant ke (h⁻¹)');
      const vd = num('vd', 'Volume of Distribution Vd (L)');
      const bioavail = num('f', 'Bioavailability F (0–1)');
      const targetCp = num('cp', 'Target Plasma Conc. Cp (mg/L)');
      if (bioavail > 1) throw new Error('Bioavailability F cannot exceed 1.0.');
      const tHalf = 0.693 / ke;
      const cl = ke * vd;
      const loadingDose = (targetCp * vd) / bioavail;
      const maintRate = (targetCp * cl) / bioavail;
      return {
        category,
        summaryTitle: 'One-Compartment PK Parameters',
        primaryValue: `t₁/₂ = ${tHalf.toFixed(2)} h | Cl = ${cl.toFixed(2)} L/h`,
        formulaUsed: 't₁/₂ = 0.693 / kₑ | Cl = kₑ × Vd | LD = (Cp × Vd) / F',
        steps: [
          `Half-life (t₁/₂) = 0.693 / ${ke} = ${tHalf.toFixed(2)} hours.`,
          `Total Clearance (Cl) = ${ke} × ${vd} = ${cl.toFixed(2)} L/h.`,
          `Loading Dose (LD) = (${targetCp} × ${vd}) / ${bioavail} = ${loadingDose.toFixed(2)} mg.`,
          `Maintenance Rate (MD/hr) = (${targetCp} × ${cl.toFixed(2)}) / ${bioavail} = ${maintRate.toFixed(2)} mg/h (${(maintRate * 12).toFixed(1)} mg q12h).`,
        ],
        notes: ['Steady state (~97% of Css) is reached after approximately 5 half-lives (~' + (5 * tHalf).toFixed(1) + ' h).'],
      };
    }

    case 'analysis': {
      const absorbance = num('absorbance', 'Measured Absorbance (A)');
      const a1pct = num('a1pct', 'Specific Absorbance A(1%, 1cm)');
      const pathLen = num('pathLen', 'Cuvette Path Length b (cm)');
      const dilFactor = num('dilFactor', 'Dilution Factor');
      const concPct = absorbance / (a1pct * pathLen); // g per 100 mL
      const concMgMl = concPct * 10; // 1% w/v = 10 mg/mL
      const origMgMl = concMgMl * dilFactor;
      return {
        category,
        summaryTitle: 'Beer-Lambert Concentration Assay',
        primaryValue: `${concMgMl.toFixed(4)} mg/mL  (Orig: ${origMgMl.toFixed(2)} mg/mL)`,
        formulaUsed: 'C (% w/v) = A / (A₁% × b) | 1% w/v = 10 mg/mL',
        steps: [
          `Measured A = ${absorbance}, A(1%, 1cm) = ${a1pct}, Path length b = ${pathLen} cm, DF = ${dilFactor}.`,
          `Cuvette concentration (% w/v) = ${absorbance} / (${a1pct} × ${pathLen}) = ${concPct.toFixed(6)} % w/v.`,
          `Convert to mg/mL: ${concPct.toFixed(6)} × 10 = ${concMgMl.toFixed(4)} mg/mL (${(concMgMl * 1000).toFixed(2)} µg/mL).`,
          `Original undiluted sample = ${concMgMl.toFixed(4)} × ${dilFactor} = ${origMgMl.toFixed(3)} mg/mL.`,
        ],
        notes: ['Keep absorbance ideally between 0.200 and 0.800 AU for minimal photometric error.'],
      };
    }
  }
}

export interface PracticeQuestion {
  id: string;
  category: CalculationCategoryId;
  prompt: string;
  expectedNumber: number;
  unit: string;
  tolerance: number;
  explanation: string;
}

export const PRACTICE_PROBLEMS: PracticeQuestion[] = [
  {
    id: 'p-1',
    category: 'dilution',
    prompt: 'How many mL of 10% w/v NaCl stock are needed to prepare 500 mL of 2% w/v NaCl?',
    expectedNumber: 100,
    unit: 'mL',
    tolerance: 0.5,
    explanation: 'V1 = (2 × 500) / 10 = 100 mL.',
  },
  {
    id: 'p-2',
    category: 'percentage',
    prompt: 'How many grams of Dextrose are required to prepare 250 mL of 5% w/v Dextrose solution?',
    expectedNumber: 12.5,
    unit: 'g',
    tolerance: 0.1,
    explanation: 'Mass = (5 × 250) / 100 = 12.5 g.',
  },
  {
    id: 'p-3',
    category: 'alligation',
    prompt: 'Using 95% v/v and 20% v/v alcohol, how many mL of 95% v/v alcohol are needed to make 750 mL of 40% v/v alcohol?',
    expectedNumber: 200,
    unit: 'mL',
    tolerance: 1,
    explanation: 'Parts 95% = 40 − 20 = 20; Parts 20% = 95 − 40 = 55; Total = 75 parts. (20/75)×750 = 200 mL.',
  },
  {
    id: 'p-4',
    category: 'isotonicity',
    prompt: 'Calculate grams of NaCl needed to make 100 mL of 1% w/v Pilocarpine HCl (E = 0.24) isotonic.',
    expectedNumber: 0.66,
    unit: 'g',
    tolerance: 0.02,
    explanation: 'NaCl needed = (0.009 × 100) − (1.0 × 0.24) = 0.90 − 0.24 = 0.66 g.',
  },
  {
    id: 'p-5',
    category: 'displacement',
    prompt: 'For 10 suppositories (1 g mould) each with 200 mg drug (DV = 2.0), how many grams of cocoa butter base are needed?',
    expectedNumber: 9,
    unit: 'g',
    tolerance: 0.1,
    explanation: 'Total drug = 2.0 g; Displaced base = 2.0 / 2.0 = 1.0 g; Base = 10 − 1 = 9.0 g.',
  },
  {
    id: 'p-6',
    category: 'molarity',
    prompt: 'How many grams of NaOH (MW = 40 g/mol) are required to prepare 500 mL of 0.2 M NaOH?',
    expectedNumber: 4,
    unit: 'g',
    tolerance: 0.05,
    explanation: 'Mass = (0.2 × 40 × 500) / 1000 = 4.0 g.',
  },
  {
    id: 'p-7',
    category: 'pharmacokinetics',
    prompt: 'A drug has an elimination rate constant ke = 0.0693 h⁻¹. What is its elimination half-life (t1/2) in hours?',
    expectedNumber: 10,
    unit: 'hours',
    tolerance: 0.1,
    explanation: 't1/2 = 0.693 / 0.0693 = 10 hours.',
  },
  {
    id: 'p-8',
    category: 'dose',
    prompt: "Using Young's Rule, calculate the dose (mg) for a 6-year-old child if the adult dose is 300 mg.",
    expectedNumber: 100,
    unit: 'mg',
    tolerance: 0.5,
    explanation: 'Young = [6 / (6 + 12)] × 300 = (6/18) × 300 = 100 mg.',
  },
];

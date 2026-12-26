import type { ExperimentDetailSections } from '../types/pharma';

/**
 * Full structured practical manual content for the pilot subset identified in
 * Pharma_Practical_AI_Pilot_Audit_v1.xlsx (BP208P Human Anatomy & Physiology II,
 * BP111P IP Limit Tests, and BP107P General Pharmacy pilot exercises).
 * Keyed by `${courseCode}-${syllabusItemNo}`.
 */
export const PILOT_EXPERIMENT_DETAILS: Record<string, ExperimentDetailSections> = {
  'BP107P-1': {
    overview:
      'Foundational pharmaceutical calculation workshop covering alligation alternate, alligation medial, and C1V1 = C2V2 dilution problems for extemporaneous compounding.',
    aim: 'To perform accurate pharmaceutical calculations for preparing solutions of desired percentage strength using alligation and dilution methods.',
    principle:
      'Alligation alternate determines the relative proportions (parts) of two solutions of different concentrations required to yield an intermediate strength. Dilution follows conservation of solute mass/volume: C1 × V1 = C2 × V2.',
    apparatus: ['Graduated measuring cylinders (10 mL, 100 mL, 500 mL)', 'Beakers (250 mL, 500 mL)', 'Glass stirring rod', 'Analytical balance (sensitivity 1 mg)'],
    reagents: ['Stock alcohol / dextrose / NaCl solutions of known % w/v or % v/v', 'Purified water IP (q.s.)'],
    procedure: [
      'Identify the higher concentration (H), lower concentration (L), and required concentration (R).',
      'Construct the alligation grid: compute parts of stronger solution = (R − L) and parts of weaker solution = (H − R).',
      'Sum total parts and scale proportionally to the final required volume.',
      'For single-stock dilution, apply V1 = (C2 × V2) / C1 and verify volume of diluent = V2 − V1.',
      'Measure volumes at eye level from the lower meniscus and mix thoroughly.',
    ],
    observations: [
      'Example: Preparing 500 mL of 40% v/v alcohol from 95% v/v and 20% v/v stocks yields 20 parts of 95% and 55 parts of 20% (total 75 parts).',
      'Calculated volumes: 133.33 mL of 95% v/v + 366.67 mL of 20% v/v = 500 mL.',
    ],
    result: 'Target solution concentrations were accurately calculated and compounded using alligation and dilution equations within ±0.5% tolerance.',
    precautions: [
      'Verify whether concentrations are expressed in % w/v, % w/w, or % v/v before mixing.',
      'Account for volume contraction when diluting concentrated ethanol with water by making up final volume to the mark.',
    ],
    references: ['Indian Pharmacopoeia (IP) General Notices', 'Ansel HC, Pharmaceutical Calculations, 15th ed.', 'B.Pharm Syllabus (2026) NEP-2020, p.57'],
    durationMinutes: 60,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • IP & Compendial Calculations',
  },
  'BP107P-4': {
    overview:
      "Preparation and standardization principles of Lugol's Solution (Aqueous Iodine Oral Solution BPC), demonstrating hydrotropic/complexation solubilization of iodine using potassium iodide.",
    aim: "To prepare and dispense 30 mL of Aqueous Iodine Solution (Lugol's Solution BPC).",
    principle:
      'Elemental iodine is sparingly soluble in water (1 in 2950). Potassium iodide (KI) reacts with iodine to form water-soluble potassium triiodide (KI3) complex, enabling a stable 5% w/v iodine aqueous solution.',
    apparatus: ['Amber glass-stoppered bottle (50 mL)', 'Mortar and pestle (glass)', 'Measuring cylinder (25 mL, 50 mL)', 'Analytical balance'],
    reagents: ['Iodine IP — 1.5 g (5% w/v)', 'Potassium iodide IP — 3.0 g (10% w/v)', 'Purified water IP — q.s. to 30 mL'],
    procedure: [
      'Weigh 3.0 g of potassium iodide accurately and dissolve it in approximately 5 mL of purified water in a glass mortar.',
      'Weigh 1.5 g of iodine crystals (using a watch glass, never metal spatulas) and add to the concentrated KI solution.',
      'Triturate gently until all iodine dissolves completely into a deep brown triiodide solution.',
      'Transfer quantitatively into a graduated cylinder and make up the volume to 30 mL with purified water.',
      'Transfer into a clean, dry amber glass-stoppered bottle and affix a properly formatted dispensing label.',
    ],
    observations: [
      'Iodine dissolves rapidly only in concentrated KI solution; adding water too early slows dissolution.',
      'Final solution is a clear, deep reddish-brown liquid with characteristic iodine odour.',
    ],
    result: "30 mL of Aqueous Iodine Solution (Lugol's Solution BPC) containing 5% w/v I2 and 10% w/v KI was prepared and dispensed in an amber bottle.",
    precautions: [
      'Never use metallic spatulas for iodine because iodine corrodes metals and contaminates the preparation.',
      'Store in airtight, light-resistant amber bottles away from heat to prevent volatilization of iodine.',
    ],
    references: ['British Pharmaceutical Codex (BPC)', 'Indian Pharmacopoeia — Aqueous Iodine Solution', 'B.Pharm Syllabus (2026) p.57'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • BPC Dispensing Manual',
  },
  'BP107P-5': {
    overview:
      'Preparation of Simple Syrup IP (66.7% w/w sucrose) demonstrating saturated solution stability against microbial growth.',
    aim: 'To prepare and submit 50 g of Simple Syrup as per Indian Pharmacopoeia (IP).',
    principle:
      'Simple Syrup IP is a nearly saturated aqueous solution of sucrose (66.7% w/w). High osmotic pressure dehydrates microorganisms, making the syrup self-preserving without added chemical preservatives; excessive heating is avoided to prevent caramelization and sucrose inversion.',
    apparatus: ['Tared beaker (100 mL)', 'Water bath', 'Glass stirring rod', 'Muslin cloth / funnel', 'Amber dispensing bottle'],
    reagents: ['Sucrose IP (crystalline) — 33.35 g', 'Purified water IP — q.s. to 50 g'],
    procedure: [
      'Weigh 33.35 g of sucrose into a clean tared beaker.',
      'Add about 16 mL of purified water and warm gently on a water bath (below 60 °C) with continuous stirring until completely dissolved.',
      'Cool to room temperature and adjust the final weight to 50.0 g with purified water.',
      'Strain through clean muslin cloth if any suspended specks are visible.',
      'Transfer to a dry, clean bottle and label with storage instructions.',
    ],
    observations: [
      'Clear, colourless, viscous sweet liquid free from suspended particulate matter.',
      'Specific gravity at 25 °C is approximately 1.31.',
    ],
    result: '50 g of Simple Syrup IP (66.7% w/w) was prepared cleanly without caramelization.',
    precautions: [
      'Do not boil over direct flame; overheating causes inversion of sucrose into glucose/fructose and yellow caramelization.',
      'Avoid excessive dilution, as sub-65% syrups permit yeast and mould fermentation.',
    ],
    references: ['Indian Pharmacopoeia (IP) — Simple Syrup', 'Cooper & Gunn Dispensing for Pharmaceutical Students', 'B.Pharm Syllabus (2026) p.57'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • IP Compendium',
  },
  'BP107P-6': {
    overview:
      'Formulation and blending of WHO Oral Rehydration Salts (low-osmolarity ORS powder) for acute diarrhoeal dehydration management.',
    aim: 'To prepare and package 1 sachet (20.5 g) of WHO Low-Osmolarity Oral Rehydration Salts (ORS) powder.',
    principle:
      'Glucose-coupled sodium transport via SGLT-1 cotransporters in the small intestinal mucosa remains intact during secretory diarrhoea. Equimolar glucose and sodium (~75 mmol/L each, total osmolarity 245 mOsm/L) drive passive water reabsorption.',
    apparatus: ['Porcelain mortar and pestle', 'Sieve No. 40 / 60', 'Analytical balance', 'Moisture-proof aluminium foil / butter paper packet'],
    reagents: [
      'Sodium chloride IP — 2.6 g',
      'Glucose (anhydrous) IP — 13.5 g',
      'Potassium chloride IP — 1.5 g',
      'Trisodium citrate dihydrate IP — 2.9 g',
    ],
    procedure: [
      'Dry individual salts gently if hygroscopic and weigh each ingredient accurately.',
      'Sift all powders separately through Sieve No. 60 to achieve uniform particle size.',
      'Mix using geometric dilution starting with the smallest quantity (KCl 1.5 g) followed by NaCl, trisodium citrate, and finally anhydrous glucose.',
      'Blend uniformly without vigorous trituration that may cause caking.',
      'Pack 20.5 g into a tightly sealed moisture-resistant sachet labelled: "Dissolve entire contents in 1 Litre of clean drinking water; use within 24 hours."',
    ],
    observations: [
      'Free-flowing white crystalline powder weighing 20.5 g total.',
      'Reconstituted solution in 1 L water yields Na+ 75 mEq/L, K+ 20 mEq/L, Cl− 65 mEq/L, Citrate 10 mmol/L, Glucose 75 mmol/L.',
    ],
    result: 'One unit dose (20.5 g) of WHO Low-Osmolarity ORS powder was formulated, mixed by geometric dilution, and packed cleanly.',
    precautions: [
      'Never boil ORS solution after reconstitution; reconstitute only with cooled boiled or potable water.',
      'Protect powder from atmospheric moisture to prevent caking of glucose and citrate.',
    ],
    references: ['WHO/UNICEF Joint Statement on Low-Osmolarity ORS (245 mOsm/L)', 'Indian Pharmacopoeia', 'B.Pharm Syllabus (2026) p.57'],
    durationMinutes: 50,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • WHO Standard Formula',
  },
  'BP111P-1': {
    overview:
      'Quantitative visual comparison assay per Indian Pharmacopoeia to verify that trace chloride impurities in pharmaceutical substances stay below official tolerance limits.',
    aim: 'To perform the IP Limit Test for Chloride on the given pharmaceutical sample (e.g., Sodium Bicarbonate / Magnesium Sulphate) and compare turbidity against standard chloride solution.',
    principle:
      'Chloride ions react with silver nitrate in the presence of dilute nitric acid to form an insoluble white opalescence/precipitate of silver chloride (AgCl). Nitric acid prevents precipitation of interfering acid radicals such as carbonate, phosphate, or oxalate.',
    apparatus: ['Two matched 50 mL Nessler cylinders (Test & Standard)', 'Graduated pipettes (1 mL, 10 mL)', 'Glass stirring rods', 'Black viewing background'],
    reagents: [
      'Dilute Nitric Acid IP (10 mL per cylinder)',
      'Silver Nitrate solution 0.1 M (1 mL per cylinder)',
      'Standard Chloride solution (25 ppm Cl−: 1 mL of 0.05845% w/v NaCl = 0.25 mg Cl−)',
      'Distilled water (chloride-free)',
    ],
    procedure: [
      'Label two clean, matched 50 mL Nessler cylinders as "Test (T)" and "Standard (S)".',
      'In Cylinder T, dissolve the specified quantity of sample in distilled water (approx. 25 mL); in Cylinder S, pipette 1.0 mL of standard chloride solution (25 ppm Cl−).',
      'Add 10 mL of dilute nitric acid to both cylinders and dilute each to the 50 mL mark with distilled water.',
      'Add 1.0 mL of 0.1 M silver nitrate solution to each cylinder, stir immediately with separate glass rods, and allow to stand protected from light for 5 minutes.',
      'Compare opalescence vertically and laterally against a dark background.',
    ],
    observations: [
      'Standard cylinder develops faint uniform white opalescence within 5 minutes.',
      'Test cylinder turbidity is visibly less intense than Standard cylinder turbidity.',
    ],
    result: 'The opalescence produced in the Test cylinder is less than that in the Standard cylinder; hence the sample PASSES the IP Limit Test for Chloride.',
    precautions: [
      'Use chloride-free distilled water and rinsed Nessler cylinders of identical internal diameter.',
      'Shield from direct sunlight, which decomposes AgCl to dark metallic silver.',
      'Use separate glass rods for Test and Standard to avoid cross-contamination.',
    ],
    references: ['Indian Pharmacopoeia (IP) Vol. I — Limit Tests', 'Beckett & Stenlake, Practical Pharmaceutical Chemistry', 'B.Pharm Syllabus (2026) p.64'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • IP Limit Test Standard',
  },
  'BP111P-2': {
    overview:
      'IP Limit Test for Sulphate utilizing barium sulphate reagent containing potassium sulphate seeding crystals and ethanol to ensure uniform turbidity.',
    aim: 'To perform the Limit Test for Sulphate on the given inorganic sample as per Indian Pharmacopoeia.',
    principle:
      'Sulphate ions react with barium chloride in dilute hydrochloric acid medium to form insoluble barium sulphate (BaSO4) turbidity. Barium sulphate reagent contains ethanol (prevents supersaturation) and trace K2SO4 (acts as seeding nuclei for rapid, uniform precipitation).',
    apparatus: ['Two matched 50 mL Nessler cylinders', 'Pipettes (1 mL, 2 mL, 5 mL)', 'Glass stirring rods'],
    reagents: [
      'Dilute Hydrochloric Acid IP (2 mL)',
      'Barium Sulphate Reagent IP (5 mL: BaCl2 + alcohol + sulphate-free K2SO4)',
      'Standard Sulphate solution (10 ppm SO4^2−: 1 mL = 0.1089 mg K2SO4)',
      'Sulphate-free distilled water',
    ],
    procedure: [
      'Label two matched 50 mL Nessler cylinders as "Test" and "Standard".',
      'Dissolve the specified sample mass in 15 mL distilled water in Test; place 1.0 mL standard sulphate solution in Standard.',
      'Add 2.0 mL of dilute HCl to both and dilute to 45 mL with distilled water.',
      'Add 5.0 mL of freshly prepared Barium Sulphate Reagent to each cylinder, stir immediately, and let stand for 5 minutes.',
      'Compare turbidity against a black surface.',
    ],
    observations: [
      'Fine uniform white turbidity appears in Standard cylinder.',
      'Test cylinder shows lower turbidity than Standard cylinder after 5 minutes.',
    ],
    result: 'Test turbidity < Standard turbidity; the sample complies with the IP Limit Test for Sulphate.',
    precautions: [
      'Use freshly prepared Barium Sulphate Reagent; shake well before pipetting.',
      'Maintain identical acid concentration in both cylinders to prevent precipitation of barium carbonate or phosphate.',
    ],
    references: ['Indian Pharmacopoeia (IP) Vol. I — Limit Test for Sulphate', 'B.Pharm Syllabus (2026) p.64'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • IP Limit Test Standard',
  },
  'BP111P-3': {
    overview:
      'Colorimetric IP Limit Test for Iron based on ferrous-thioglycolate purple coordination complex in ammoniacal buffer.',
    aim: 'To determine whether trace iron impurity in the sample falls within the IP limit using the thioglycollic acid method.',
    principle:
      'Thioglycollic acid reduces ferric (Fe3+) ions to ferrous (Fe2+) ions and simultaneously forms a reddish-purple ferrous thioglycolate complex in an alkaline medium buffered with citric acid and ammonia. Citric acid complexes interfering cations (Ca2+, Mg2+, Al3+) and prevents iron hydroxide precipitation.',
    apparatus: ['Two 50 mL Nessler cylinders', 'Pipettes', 'White tile viewing surface'],
    reagents: [
      'Iron-free Citric Acid 20% w/v (2 mL)',
      'Thioglycollic Acid (0.1 mL)',
      'Strong Ammonia solution (iron-free, to make alkaline)',
      'Standard Iron solution (20 ppm Fe: 2.0 mL = 0.04 mg Fe)',
    ],
    procedure: [
      'Prepare Test (sample dissolved in 20 mL water) and Standard (2.0 mL standard iron solution diluted to 20 mL) in matched Nessler cylinders.',
      'Add 2.0 mL of 20% w/v iron-free citric acid solution and 0.1 mL of thioglycollic acid to each cylinder.',
      'Mix well, render alkaline with iron-free strong ammonia solution, and dilute to 50 mL with distilled water.',
      'Allow to stand for 5 minutes and compare the purple-pink colour intensity vertically over a white tile.',
    ],
    observations: [
      'Standard develops a distinct pale rose-purple colour.',
      'Test solution colour intensity is paler than the Standard.',
    ],
    result: 'Purple colour intensity in Test is less than Standard; sample PASSES the IP Limit Test for Iron.',
    precautions: [
      'Ensure all reagents (especially ammonia and citric acid) are strictly iron-free.',
      'Add citric acid BEFORE ammonia so iron does not precipitate as Fe(OH)3.',
    ],
    references: ['Indian Pharmacopoeia (IP) Vol. I — Limit Test for Iron', 'B.Pharm Syllabus (2026) p.64'],
    durationMinutes: 45,
    difficulty: 'Intermediate',
    sourceBadge: 'Pilot Complete • IP Limit Test Standard',
  },
  'BP111P-4': {
    overview:
      'Dithizone solvent-extraction IP Limit Test for Lead sensitive down to parts-per-million heavy-metal contamination.',
    aim: 'To perform the IP Limit Test for Lead using the dithizone (diphenylthiocarbazone) extraction method.',
    principle:
      'At pH 9–11 (ammoniacal cyanide-citrate buffer), lead ions react with dithizone in chloroform to form a cherry-red lead dithizonate complex soluble in chloroform. Cyanide masks interfering Cu, Zn, Cd, and Ni ions; hydroxylamine hydrochloride prevents oxidation of dithizone.',
    apparatus: ['Separating funnels (125 mL, lead-free)', 'Matched Nessler cylinders', 'pH paper'],
    reagents: [
      'Ammonium citrate solution (lead-free)',
      'Potassium cyanide solution (10% w/v — handle strictly in fume hood)',
      'Hydroxylamine hydrochloride solution (20% w/v)',
      'Dithizone extraction solution in chloroform',
      'Standard Lead solution (1 ppm Pb)',
    ],
    procedure: [
      'Perform entire extraction in a fume hood using lead-free glassware rinsed with warm dilute HNO3.',
      'Transfer Test and Standard lead solutions into separate separating funnels and add ammonium citrate, hydroxylamine HCl, and phenol red indicator; adjust pH to ~9.5 with ammonia.',
      'Add KCN masking solution and extract successively with 5 mL portions of dithizone-chloroform solution until the green dithizone layer remains unchanged.',
      'Wash combined chloroform extracts with dilute nitric acid / ammoniacal cyanide wash as per IP and compare the violet-red colour against Standard.',
    ],
    observations: [
      'Chloroform layer turns violet-red proportional to trace Pb2+ present.',
      'Test extract colour intensity does not exceed Standard lead extract.',
    ],
    result: 'Lead content in the sample is below the official IP limit (PASS).',
    precautions: [
      'Potassium cyanide is highly toxic; NEVER mix KCN with acids (generates HCN gas) and handle exclusively inside a working fume hood.',
      'All glassware must be pre-washed with dilute nitric acid and lead-free water.',
    ],
    references: ['Indian Pharmacopoeia (IP) Vol. I — Limit Test for Lead', 'B.Pharm Syllabus (2026) p.64'],
    durationMinutes: 60,
    difficulty: 'Advanced',
    sourceBadge: 'Pilot Complete • IP Limit Test Standard',
  },
  'BP111P-5': {
    overview:
      'Gutzeit apparatus IP Limit Test for Arsenic detecting arsine gas by yellow-brown mercuric chloride stain.',
    aim: 'To perform the IP Limit Test for Arsenic using the Gutzeit apparatus.',
    principle:
      'Pentavalent arsenic is reduced to trivalent arsenic by potassium iodide and stannous chloride, and then to arsine gas (AsH3) by nascent hydrogen generated from granulated zinc and hydrochloric acid. Arsine reacts with dry mercuric chloride paper to produce a yellow-to-brown stain compared against a 10 ppm standard.',
    apparatus: ['Standard IP Gutzeit apparatus (120 mL wide-mouthed bottle, glass tube 200 mm × 6.5 mm ID, rubber bungs, clips)'],
    reagents: [
      'Arsenic-free Hydrochloric Acid & Stannated HCl',
      'Potassium iodide (1 g) & Zinc granulated (10 g, arsenic-free)',
      'Lead acetate cotton wool plug (traps interfering H2S gas)',
      'Mercuric chloride paper (freshly dried)',
      'Standard Arsenic solution (10 ppm As2O3: 1.0 mL = 0.01 mg As)',
    ],
    procedure: [
      'Pack the lower constriction of the glass tube lightly with lead acetate cotton wool to absorb any hydrogen sulphide.',
      'Clamp a dry mercuric chloride paper disc flat between the upper rubber bungs.',
      'Place Test solution (or 1.0 mL Standard Arsenic solution in parallel apparatus) into the wide-mouthed bottle with stannated HCl and 1 g KI.',
      'Add 10 g arsenic-free granulated zinc, immediately insert the fitted glass tube, and immerse the bottle in a water bath at ~40 °C for 40 minutes.',
      'Remove the HgCl2 paper immediately and compare stain intensity in daylight.',
    ],
    observations: [
      'Standard HgCl2 disc shows a distinct pale yellow-brown circular stain.',
      'Test HgCl2 disc stain is fainter than the Standard stain.',
    ],
    result: 'The arsenic stain produced by the Test sample is less intense than the 10 ppm Standard stain; sample PASSES.',
    precautions: [
      'Perform in a fume hood because arsine gas (AsH3) and HgCl2 are highly toxic.',
      'Ensure lead acetate cotton wool is evenly packed (neither blocking gas flow nor allowing H2S bypass).',
      'Examine stains immediately in diffused daylight as they fade on exposure.',
    ],
    references: ['Indian Pharmacopoeia (IP) Vol. I — Limit Test for Arsenic', 'B.Pharm Syllabus (2026) p.64'],
    durationMinutes: 60,
    difficulty: 'Advanced',
    sourceBadge: 'Pilot Complete • IP Limit Test Standard',
  },
  'BP208P-1': {
    overview:
      'Anatomical identification of central and peripheral nervous system structures using preserved specimens, brain sagittal models, and spinal cord cross-sections.',
    aim: 'To study the gross anatomy and functional subdivisions of the human central and peripheral nervous systems using anatomical models and charts.',
    principle:
      'The nervous system coordinates sensory input, integration, and motor output via the CNS (brain and spinal cord) and PNS (12 pairs of cranial nerves, 31 pairs of spinal nerves, and autonomic divisions).',
    apparatus: ['Sagittal dissectible human brain model', 'Spinal cord cross-section model with nerve roots', 'Cranial nerve & reflex arc wall charts', 'Pointer and observation logbook'],
    reagents: ['Not applicable (dry anatomical models / mounted museum specimens)'],
    procedure: [
      'Identify cerebral lobes (frontal, parietal, temporal, occipital), gyri, sulci, and the corpus callosum on the sagittal brain model.',
      'Locate the diencephalon (thalamus, hypothalamus), brainstem (midbrain, pons, medulla oblongata), and cerebellum.',
      'Trace the ventricles and meninges (dura mater, arachnoid mater, pia mater).',
      'Examine the spinal cord cross-section to distinguish H-shaped grey matter (dorsal/ventral horns) from surrounding white matter tracts and dorsal/ventral nerve roots.',
      'Sketch labelled diagrams in the practical record with primary physiological functions of each structure.',
    ],
    observations: [
      'Cerebral cortex exhibits folded grey matter externally and white matter tracts internally, whereas the spinal cord displays central grey matter surrounded by peripheral white matter.',
    ],
    result: 'Gross anatomical landmarks of the brain, brainstem, cerebellum, and spinal cord were identified and documented with clinical correlations.',
    precautions: [
      'Handle dissectible resin models gently; do not force magnetic pins.',
      'If observing wet formalin-preserved specimens, wear nitrile gloves and work in a ventilated area.',
    ],
    references: ['Tortora GJ, Principles of Anatomy and Physiology', 'Laboratory Manual for Anatomy and Physiology (Pilot Text-Readable Manual)', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 60,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • A&P Lab Manual Mapped',
  },
  'BP208P-2': {
    overview:
      'Structural study of the upper and lower respiratory tract, bronchial tree, and alveolar gas-exchange units using anatomical models.',
    aim: 'To identify the organs and structural features of the human respiratory system using anatomical models.',
    principle:
      'The respiratory system comprises a conducting zone (nasal cavity, pharynx, larynx, trachea, bronchi, terminal bronchioles) that warms, humidifies, and filters air, and a respiratory zone (respiratory bronchioles, alveolar ducts, alveoli) where O2/CO2 diffusion occurs across the respiratory membrane.',
    apparatus: ['Torso & dissectible lung/larynx anatomical model', 'Bronchial tree & alveolar magnification model', 'Laryngeal cartilage chart'],
    reagents: ['Not applicable (anatomical models)'],
    procedure: [
      'Trace the upper airway from nasal conchae and nasopharynx through the oropharynx and laryngopharynx.',
      'Examine the larynx to identify thyroid, cricoid, and epiglottic cartilages plus vocal folds.',
      'Observe C-shaped hyaline cartilage rings on the trachea and trace bifurcation at the carina into right (wider, steeper) and left primary bronchi.',
      'Count lung lobes (right lung: 3 lobes separated by horizontal & oblique fissures; left lung: 2 lobes + cardiac notch).',
      'Inspect the alveolar cluster model showing Type I/II pneumocytes and pulmonary capillary network.',
    ],
    observations: [
      'Right main bronchus is shorter, wider, and more vertical than the left; left lung accommodates the heart via the cardiac notch.',
    ],
    result: 'All conducting and respiratory zone structures of the respiratory system were identified and sketched cleanly.',
    precautions: ['Reassemble thoracic ribcage and lung lobes in proper anatomical orientation after inspection.'],
    references: ['Tortora GJ, Principles of Anatomy and Physiology', 'Laboratory Manual for Anatomy and Physiology (Pilot Manual)', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • A&P Lab Manual Mapped',
  },
  'BP208P-3': {
    overview:
      'Anatomical mapping of the alimentary canal and accessory digestive organs relevant to oral drug absorption and first-pass metabolism.',
    aim: 'To study the anatomy of the human gastrointestinal tract and accessory digestive organs using anatomical models.',
    principle:
      'Oral dosage forms traverse the oesophagus, stomach (acidic disintegration/dissolution), small intestine (major surface area for absorption via villi and microvilli), and large intestine, while venous drainage from the GI tract enters the hepatic portal vein prior to systemic circulation.',
    apparatus: ['Dissectible human torso model', 'Stomach, liver-gallbladder-pancreas, and intestinal villus models'],
    reagents: ['Not applicable (anatomical models)'],
    procedure: [
      'Identify oral cavity structures, salivary glands (parotid, submandibular, sublingual), and oesophagus.',
      'Examine stomach regions (cardia, fundus, body, pylorus), lesser/greater curvatures, and internal rugae.',
      'Trace the three segments of the small intestine: duodenum (C-shaped receiving bile/pancreatic ducts), jejunum, and ileum (terminating at ileocaecal valve).',
      'Identify caecum, appendix, ascending/transverse/descending/sigmoid colon, rectum, and anal canal.',
      'Locate liver lobes, gallbladder, cystic/common bile duct, and pancreas on the accessory organ model.',
    ],
    observations: [
      'Small intestinal mucosa displays circular folds (plicae circulares) and villi maximizing absorptive surface area.',
    ],
    result: 'All GI tract segments and accessory digestive glands were identified and correlated with pharmacokinetic absorption sites.',
    precautions: ['Ensure removable liver and stomach clips are secured cleanly after examination.'],
    references: ['Tortora GJ, Principles of Anatomy and Physiology', 'Laboratory Manual for Anatomy and Physiology (Pilot Manual)', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • A&P Lab Manual Mapped',
  },
  'BP208P-4': {
    overview:
      'Comparative study of male and female human reproductive anatomy using sagittal pelvic models.',
    aim: 'To identify the primary and accessory organs of the male and female reproductive systems using anatomical models.',
    principle:
      'Primary gonads (testes and ovaries) produce gametes and sex steroid hormones under hypothalamic-pituitary control (GnRH, FSH, LH), while accessory ducts and glands support gamete transport, fertilization, and gestation.',
    apparatus: ['Male sagittal pelvic anatomical model', 'Female sagittal pelvic anatomical model', 'Histology/gametogenesis charts'],
    reagents: ['Not applicable (anatomical models)'],
    procedure: [
      'On the male model, identify testes, epididymis, vas deferens, seminal vesicles, prostate gland, bulbourethral glands, and urethra.',
      'On the female model, identify ovaries, fimbriae, uterine (Fallopian) tubes, uterus (fundus, body, cervix), endometrium/myometrium, and vagina.',
      'Note anatomical relationships to the urinary bladder and rectum in both sagittal planes.',
      'Record structural features and endocrine feedback pathways in the practical manual.',
    ],
    observations: [
      'Prostate surrounds the prostatic urethra inferior to the bladder; uterus sits anteverted/anteflexed superior to the bladder.',
    ],
    result: 'Male and female reproductive organs and pelvic anatomical relations were accurately identified and documented.',
    precautions: ['Handle delicate fallopian tube and ureter components carefully during demonstration.'],
    references: ['Tortora GJ, Principles of Anatomy and Physiology', 'Laboratory Manual for Anatomy and Physiology (Pilot Manual)', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • A&P Lab Manual Mapped',
  },
  'BP208P-5': {
    overview:
      'Structured clinical demonstration of a general neurological examination evaluating mental status, cranial nerves, motor strength, coordination, and sensory integrity.',
    aim: 'To demonstrate and record the steps of a standard general neurological examination on a healthy volunteer.',
    principle:
      'Systematic testing of higher cortical function, cranial nerves (I–XII), motor tone/power, cerebellar coordination, and superficial/deep sensations localizes lesions across upper motor neuron, lower motor neuron, or peripheral pathways.',
    apparatus: ['Percussion knee hammer', '128 Hz & 512 Hz tuning forks', 'Cotton wisp & blunt pin', 'Penlight', 'Snellen eye chart'],
    reagents: ['70% isopropyl alcohol wipes for instrument sanitization'],
    procedure: [
      'Assess orientation to person, place, and time (Glasgow Coma Scale / mini-mental check).',
      'Check pupillary light reflex (CN II afferent, CN III efferent) and extraocular H-pattern tracking (CN III, IV, VI).',
      'Test facial sensation and motor symmetry (CN V, VII), gag/palatal elevation (CN IX, X), and tongue protrusion (CN XII).',
      'Evaluate muscle power (MRC 0–5 scale) in upper and lower limbs and cerebellar finger-to-nose coordination + Romberg balance test.',
      'Assess light touch and vibration sense (128 Hz tuning fork over bony prominences).',
    ],
    observations: [
      'Volunteer alert and oriented ×3; pupils equal and reactive to light; motor power 5/5 bilaterally; negative Romberg sign.',
    ],
    result: 'General neurological screening examination was demonstrated systematically with normal intact baseline findings.',
    precautions: [
      'Obtain verbal consent from the volunteer and explain each step before touching.',
      'Use clean cotton wisps per subject and sanitize tuning forks/hammers after use.',
    ],
    references: ['Hutchison’s Clinical Methods', 'Laboratory Manual for Anatomy and Physiology (Pilot Manual)', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 60,
    difficulty: 'Intermediate',
    sourceBadge: 'Pilot Complete • Clinical Physiology Pilot',
  },
  'BP208P-6': {
    overview:
      'Assessment of Cranial Nerve I (Olfactory Nerve) integrity using non-irritating volatile aromatic substances.',
    aim: 'To demonstrate and evaluate the sensory function of the olfactory nerve (Cranial Nerve I).',
    principle:
      'Odorant molecules dissolve in nasal mucus and bind olfactory receptor neurons in the cribriform plate mucosa, transmitting signals along CN I directly to the olfactory bulb. Irritating substances (e.g., ammonia) stimulate CN V (trigeminal) pain fibres and must be avoided.',
    apparatus: ['Amber screw-cap vials containing non-irritating test scents', 'Blindfold (optional)', 'Penlight / nasal speculum'],
    reagents: ['Peppermint oil, clove oil, vanilla extract, or roasted coffee grounds (non-irritating odorants)'],
    procedure: [
      'Confirm patency of each nostril by asking the subject to occlude one nostril and breathe gently.',
      'Ask the subject to close both eyes and occlude the left nostril.',
      'Hold an open vial of clove or peppermint oil ~2–3 cm beneath the right nostril and ask the subject to inhale gently and identify the odour.',
      'Repeat using a different scent on the left nostril after a 30-second washout interval.',
      'Record ability to detect and correctly identify each scent bilaterally.',
    ],
    observations: [
      'Subject detected and accurately named peppermint (right nostril) and clove/coffee (left nostril) without hesitation.',
    ],
    result: 'Bilateral olfactory nerve (CN I) function is intact (normosmia).',
    precautions: [
      'Do NOT use pungent trigeminal irritants like ammonia, formalin, or glacial acetic acid, which falsely trigger CN V.',
      'Allow brief air clearance between vials to prevent olfactory adaptation/fatigue.',
    ],
    references: ['Ghai CL, A Textbook of Practical Physiology', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 30,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • Clinical Physiology Pilot',
  },
  'BP208P-7': {
    overview:
      'Mapping of primary gustatory modalities (sweet, salty, sour, bitter) mediated by Cranial Nerves VII and IX across the tongue.',
    aim: 'To examine and map the four basic taste modalities across different regions of the human tongue.',
    principle:
      'Taste buds detect chemical tastants via GPCRs (sweet, bitter, umami) and ion channels (salty, sour). Anterior two-thirds taste fibres travel via chorda tympani (CN VII), while posterior one-third taste fibres travel via glossopharyngeal nerve (CN IX).',
    apparatus: ['Sterile cotton buds / droppers', '4 labelled glass beakers', 'Drinking water for rinsing', 'Tongue mapping chart'],
    reagents: [
      'Sweet: 5% w/v Sucrose solution',
      'Salty: 2% w/v Sodium chloride solution',
      'Sour: 1% w/v Citric acid solution',
      'Bitter: 0.1% w/v Quinine sulphate solution',
    ],
    procedure: [
      'Ask the subject to rinse mouth thoroughly with potable water and dry the protruded tongue gently with clean gauze.',
      'Apply one drop of test solution using a fresh cotton bud to the tip, lateral margins, and posterior dorsum without letting the subject retract the tongue.',
      'Ask the subject to point to the perceived taste on a printed card (Sweet / Salty / Sour / Bitter) before speaking.',
      'Rinse mouth thoroughly with water and wait 1 minute before testing the next solution (test bitter last).',
      'Record response latency and regional sensitivity.',
    ],
    observations: [
      'All four modalities were detected across the tongue, with slightly higher sensitivity for sweet at tip, salty/sour along lateral borders, and bitter posteriorly.',
    ],
    result: 'Gustatory pathways (CN VII and CN IX) are intact across all tested taste modalities.',
    precautions: [
      'Use a fresh sterile cotton bud for every application and never reuse swabs across subjects.',
      'Test bitter solution last as it lingers longest on circumvallate papillae.',
    ],
    references: ['Ghai CL, A Textbook of Practical Physiology', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 40,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • Clinical Physiology Pilot',
  },
  'BP208P-8': {
    overview:
      'Measurement of distant and near visual acuity using Snellen chart and Jaeger card, plus colour vision screening.',
    aim: 'To determine distant visual acuity using a Snellen chart and near visual acuity using a Jaeger chart.',
    principle:
      'Visual acuity measures the spatial resolving power of the macula/fovea based on the minimum angle of resolution (1 minute of arc at standard 6-metre distance). Acuity is expressed as d/D where d = testing distance (6 m) and D = distance at which a normal eye reads the line.',
    apparatus: ['Illuminated Snellen distance chart', 'Jaeger near-vision reading card', 'Opaque eye occluder', 'Measuring tape (6 m)'],
    reagents: ['Not applicable'],
    procedure: [
      'Seat the subject at exactly 6 metres (20 feet) from a well-lit Snellen chart at eye level.',
      'Occlude the left eye gently without pressing on the eyeball and ask the subject to read lines top-to-bottom with the right eye.',
      'Record the smallest line read completely (e.g., 6/6 or 6/9). If wearing spectacles, record both unaided and aided acuity.',
      'Repeat for the left eye, then test binocular vision.',
      'Hold Jaeger card at 35 cm under good light to record near vision (e.g., N6 / J1).',
    ],
    observations: [
      'Right eye: 6/6 (unaided); Left eye: 6/6 (unaided); Near vision: N6 at 35 cm.',
    ],
    result: 'Distant and near visual acuity recorded accurately as 6/6 bilaterally.',
    precautions: [
      'Do not compress the occluded eye with fingers, as pressure causes transient blurred vision during subsequent testing.',
      'Ensure uniform chart illumination without glare.',
    ],
    references: ['Ghai CL, A Textbook of Practical Physiology', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 40,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • Clinical Physiology Pilot',
  },
  'BP208P-9': {
    overview:
      'Elicitation and grading of superficial and deep tendon reflexes (monosynaptic myotatic stretch reflexes) to assess spinal arc integrity.',
    aim: 'To demonstrate superficial (plantar, abdominal) and deep tendon reflexes (knee jerk, ankle jerk, biceps jerk) in a human subject.',
    principle:
      'Tapping a stretched tendon activates muscle spindle Ia afferents, synapsing directly onto alpha motor neurons in the spinal cord (monosynaptic reflex arc) to produce brisk contraction of the agonist muscle.',
    apparatus: ['Queen Square / Taylor percussion knee hammer', 'Blunt wooden applicator stick', 'Examination couch/chair'],
    reagents: ['Not applicable'],
    procedure: [
      'For Knee Jerk (L2–L4): Seat the subject with legs hanging freely or cross one leg over the other; palpate patellar tendon below the patella and strike briskly with the hammer.',
      'For Biceps Jerk (C5–C6): Support the slightly flexed forearm, place thumb over the biceps tendon in the cubital fossa, and strike your thumb.',
      'For Ankle Jerk (S1–S2): Slightly dorsiflex the foot and strike the Achilles tendon.',
      'For Plantar Reflex (L5–S1): Stroke the lateral sole from heel toward little toe and medially across the ball of the foot using a blunt tip.',
      'Grade deep tendon reflexes on the 0 to 4+ scale (2+ = normal brisk).',
    ],
    observations: [
      'Knee, biceps, and ankle jerks elicited cleanly at Grade 2+ bilaterally; plantar response showed normal flexor toe curling (negative Babinski).',
    ],
    result: 'Deep tendon and superficial spinal reflex arcs are intact and symmetrical (Grade 2+).',
    precautions: [
      'Ensure complete muscle relaxation; if diminished, apply Jendrassik’s reinforcement manoeuvre (interlocking and pulling hands apart).',
      'Never use sharp needles for plantar testing—use a blunt tip only.',
    ],
    references: ['Ghai CL, A Textbook of Practical Physiology', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 45,
    difficulty: 'Intermediate',
    sourceBadge: 'Pilot Complete • Clinical Physiology Pilot',
  },
  'BP208P-10': {
    overview:
      'Measurement and comparison of oral, axillary, and digital tympanic/infrared body temperatures and physiological diurnal variation.',
    aim: 'To record human body temperature accurately using clinical digital and glass/infrared thermometers.',
    principle:
      'Hypothalamic thermoregulation maintains core body temperature near 37.0 °C (98.6 °F). Oral temperature averages ~36.8–37.2 °C, while axillary readings run ~0.5 °C lower due to superficial skin cooling.',
    apparatus: ['Digital clinical thermometer', 'Non-contact infrared thermometer', 'Stopwatch'],
    reagents: ['70% isopropyl alcohol swabs for disinfection'],
    procedure: [
      'Sanitize the thermometer probe with a 70% alcohol swab and allow it to air-dry.',
      'For oral recording, place the probe tip under the tongue in the posterior sublingual pocket; instruct subject to keep lips closed and breathe through the nose until beep (~60 s).',
      'Record temperature in both °C and °F.',
      'Sanitize probe and repeat in the dry axilla (held firmly against chest wall) for comparison.',
      'Compare readings against normal physiological reference ranges.',
    ],
    observations: [
      'Oral reading: 36.9 °C (98.4 °F); Axillary reading: 36.4 °C (97.5 °F).',
    ],
    result: 'Body temperature recorded within normothermic physiological limits; expected ~0.5 °C oral-axillary gradient observed.',
    precautions: [
      'Wait at least 15–20 minutes if the subject recently consumed hot/cold beverages.',
      'Disinfect probes thoroughly before and after every subject.',
    ],
    references: ['Tortora GJ, Principles of Anatomy and Physiology', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 30,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • Clinical Physiology Pilot',
  },
  'BP208P-11': {
    overview:
      'Spirometric measurement of Tidal Volume (TV), Inspiratory/Expiratory Reserve Volumes, and Vital Capacity (VC) in healthy subjects.',
    aim: 'To determine Tidal Volume (TV) and Vital Capacity (VC) using a student wet/dry spirometer.',
    principle:
      'Tidal volume (~500 mL) is the air inspired/expired during quiet resting breathing. Vital capacity (~3500–4800 mL) is the maximum air expelled after a deepest possible inspiration (VC = TV + IRV + ERV), providing a key index of ventilatory mechanics.',
    apparatus: ['Hutchinson’s student wet spirometer or digital handheld spirometer', 'Disposable / sterilized mouthpieces', 'Nose clip'],
    reagents: ['70% isopropyl alcohol / antiseptic soak for reusable mouthpieces'],
    procedure: [
      'Zero the spirometer pointer and attach a clean disposable mouthpiece; apply a nose clip to the standing subject.',
      'For Tidal Volume: Ask the subject to breathe quietly; inhale normally and exhale passively into the spirometer mouthpiece; repeat 3 times and average.',
      'Reset spirometer to zero. Instruct subject to take the deepest possible inspiration outside the tube, seal lips tightly around mouthpiece, and exhale maximally and steadily until no more air can be expelled.',
      'Record the highest of three consistent Vital Capacity trials.',
      'Convert ambient volume readings to BTPS if required by laboratory chart.',
    ],
    observations: [
      'Mean Tidal Volume: ~480–520 mL; Peak Vital Capacity: ~3900–4400 mL depending on height, sex, and posture.',
    ],
    result: 'Tidal Volume and Vital Capacity were determined successfully within predicted normative ranges.',
    precautions: [
      'Always use a fresh disposable or disinfected mouthpiece per student.',
      'Perform Vital Capacity in a standing posture to maximize diaphragmatic excursion; allow rest between efforts to avoid dizziness.',
    ],
    references: ['Ghai CL, A Textbook of Practical Physiology', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 50,
    difficulty: 'Intermediate',
    sourceBadge: 'Pilot Complete • Respiratory Physiology Pilot',
  },
  'BP208P-12': {
    overview:
      'Anthropometric calculation of Body Mass Index (BMI) and waist-to-hip ratio for metabolic risk classification.',
    aim: 'To record height and body weight accurately and calculate Body Mass Index (BMI) with clinical classification.',
    principle:
      'BMI = Weight (kg) / [Height (m)]². It provides a standardized screening index for underweight (<18.5), normal (18.5–24.9 WHO / 18.5–22.9 Asia-Pacific), overweight, and obesity categories.',
    apparatus: ['Stadiometer (height scale in cm/m)', 'Calibrated digital/beam weighing scale (kg)', 'Non-stretch measuring tape'],
    reagents: ['Not applicable'],
    procedure: [
      'Calibrate weighing scale to zero on a flat floor; ask subject to remove shoes and heavy outer garments.',
      'Measure standing height with heels, buttocks, and occiput touching the stadiometer vertical rod (Frankfurt plane).',
      'Record weight to the nearest 0.1 kg and height in metres.',
      'Compute BMI = Weight (kg) / (Height (m))² and compare against both WHO global and Asia-Pacific cut-offs.',
    ],
    observations: [
      'Sample measurement: Weight = 64.0 kg, Height = 1.72 m → BMI = 64.0 / (1.72)² = 21.63 kg/m² (Normal weight).',
    ],
    result: 'Subject anthropometric data and BMI (21.63 kg/m²) recorded and classified cleanly.',
    precautions: [
      'Keep head level in the Frankfurt horizontal plane during height measurement.',
      'Note that BMI does not distinguish lean muscle mass from adiposity in athletic subjects.',
    ],
    references: ['WHO BMI Classification Guidelines', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 30,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • Clinical Physiology Pilot',
  },
  'BP208P-13': {
    overview:
      'Pharmacological and practical demonstration of barrier, hormonal, and intrauterine contraceptive devices alongside hCG immunochromatographic pregnancy testing.',
    aim: 'To study common family planning devices and understand the principle of immunological pregnancy diagnosis tests.',
    principle:
      'Contraceptives prevent fertilization or implantation via mechanical barriers, spermicides, copper ion toxicity (Cu-IUDs), or progestin/estrogen inhibition of ovulation. Rapid urine pregnancy strips use lateral-flow sandwich immunoassay detecting urinary β-hCG (threshold ~25 mIU/mL).',
    apparatus: ['Display tray of contraceptive devices (male/female condoms, Cu-T 380A, diaphragm, OC pill packs, emergency pill sample)', 'Lateral-flow β-hCG test cassette', 'Dropper & sample cup'],
    reagents: ['Simulated control urine samples (positive control & negative control)'],
    procedure: [
      'Inspect and classify displayed contraceptive methods into barrier, hormonal (combined/progestin-only), intrauterine (Cu-T / LNG-IUS), and permanent categories.',
      'Note mechanism of action, Pearl Index efficacy, and patient counselling points for each.',
      'Perform simulated pregnancy test: add 3 drops of control sample into the "S" well of the cassette and wait 3–5 minutes.',
      'Interpret Control (C) and Test (T) bands cleanly.',
    ],
    observations: [
      'Control line (C) appears in all valid tests; appearance of both C and T lines indicates positive β-hCG detection.',
    ],
    result: 'Family planning devices were classified with counselling criteria, and lateral-flow pregnancy test controls were interpreted accurately.',
    precautions: [
      'Read lateral-flow strips strictly within the manufacturer’s 3–5 minute window to avoid false-positive evaporation lines.',
      'Absent Control (C) line invalidates the test regardless of the T line.',
    ],
    references: ['Park K, Textbook of Preventive and Social Medicine', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 45,
    difficulty: 'Beginner',
    sourceBadge: 'Pilot Complete • Public Health & A&P Pilot',
  },
  'BP208P-14': {
    overview:
      'Case-file pathophysiology workshop analysing clinical presentation, laboratory markers, and organ mechanisms across 9 major systemic disorders.',
    aim: 'To analyse the pathophysiology of IBD, peptic ulcer, jaundice, hepatitis, typhoid, asthma, tuberculosis, diabetes, and thyroid disorders using clinical case files.',
    principle:
      'Structured case correlation links underlying cellular/immunological injury (e.g., H. pylori mucosal breakdown, airway eosinophilic hyperresponsiveness, β-cell insulin deficiency, TSH/T3/T4 feedback dysregulation) to clinical symptoms and diagnostic biomarkers.',
    apparatus: ['De-identified clinical case dossiers (9 conditions)', 'Reference lab biomarker chart', 'Case analysis worksheet'],
    reagents: ['Not applicable (case-based clinical study)'],
    procedure: [
      'Review assigned case file demographics, chief complaints, vitals, and lab values (LFTs, Widal/blood culture, spirometry, HbA1c, TSH/free T4, sputum AFB).',
      'Identify the primary affected organ system and trace the step-by-step pathophysiological cascade.',
      'Differentiate key look-alike presentations (e.g., Crohn’s disease vs ulcerative colitis in IBD; pre-hepatic vs hepatic vs obstructive jaundice; Type 1 vs Type 2 diabetes).',
      'Summarize diagnostic markers and rational pharmacotherapy targets for each case.',
    ],
    observations: [
      'Case files demonstrate clear correlation between elevated conjugated bilirubin/ALP (obstructive jaundice), reversible FEV1 drop (asthma), and fasting glucose/HbA1c elevation (diabetes).',
    ],
    result: 'Pathophysiological mechanisms and diagnostic biomarkers for all 9 systemic disorders were mapped from clinical case records.',
    precautions: [
      'Treat all clinical case reports purely for educational analysis without drawing unverified clinical diagnoses outside supervised medical care.',
    ],
    references: ['Walker & Whittlesea, Clinical Pharmacy and Therapeutics', 'Harsh Mohan, Textbook of Pathology', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 90,
    difficulty: 'Intermediate',
    sourceBadge: 'Pilot Complete • Case Pathophysiology Pilot',
  },
  'BP208P-15': {
    overview:
      'Hands-on Basic Life Support (BLS) and Cardiopulmonary Resuscitation (CPR) training on adult resuscitation manikins.',
    aim: 'To demonstrate high-quality adult Cardiopulmonary Resuscitation (CPR) steps on a training manikin as per AHA BLS guidelines.',
    principle:
      'Immediate chest compressions maintain minimum coronary and cerebral perfusion pressure during cardiac arrest until spontaneous circulation or defibrillation (AED) restores an organized rhythm.',
    apparatus: ['Adult CPR training manikin with compression depth feedback', 'Pocket mask / bag-valve-mask (Ambu bag)', 'Training AED unit', 'Stopwatch'],
    reagents: ['70% alcohol wipes for manikin face disinfection'],
    procedure: [
      'Ensure scene safety, check responsiveness ("Are you okay?"), and call emergency medical services + request an AED immediately.',
      'Check carotid pulse and normal breathing simultaneously for no more than 10 seconds.',
      'Place heel of one hand on the lower half of the sternum, interlock second hand, keep elbows locked, and perform 30 chest compressions at 100–120 compressions/min to a depth of 5–6 cm allowing full chest recoil.',
      'Open airway via head-tilt chin-lift and deliver 2 rescue breaths (1 second each, watching visible chest rise) using a pocket mask.',
      'Continue 30:2 cycles minimizing interruptions (<10 seconds) and follow training AED voice prompts as soon as pads are applied.',
    ],
    observations: [
      'Manikin feedback indicator confirmed compression depth of 5–6 cm at ~110/min with full chest recoil and adequate ventilation chest rise.',
    ],
    result: 'Adult BLS CPR protocol (30:2 compression-ventilation ratio + AED readiness) demonstrated accurately on training manikin.',
    precautions: [
      'NEVER practice chest compressions or defibrillation on a live human volunteer—use certified manikins only.',
      'Clean manikin face shields between trainees.',
    ],
    references: ['American Heart Association (AHA) BLS Provider Guidelines', 'B.Pharm Syllabus (2026) p.89'],
    durationMinutes: 60,
    difficulty: 'Intermediate',
    sourceBadge: 'Pilot Complete • BLS Manikin Training',
  },
};

# Storyboard
Schematic Blender scene (stomach, duodenum, pancreas, gallbladder, liver, ileum, brain). All positions are schematic, not to scale.

## s01 — The GI tract as a regulatory organ
Camera: [0.5, 1.2, 17] → [0.5, 1.2, 16] (x, z, distance)
Cells shown: organ labels only
On-screen bullets:
- @2%: Follow one meal: fasting → fed
- @35%: Classical endocrine: gastrin · CCK · secretin · GIP · motilin
- @55%: Other gut peptides: ghrelin · GLP-1 · GLP-2 · PYY · oxyntomodulin
- @70%: Local: somatostatin · histamine · serotonin
- @82%: Neurocrines: VIP · GRP · substance P · enkephalins · ACh · NO
- @92%: Insulin & glucagon = pancreatic partners
Signals:

## s02 — Enteroendocrine cells and signaling routes
Camera: [-0.3, -2.2, 9] → [0.3, -2.6, 6] (x, z, distance)
Cells shown: EC, L, neuron, hypo
On-screen bullets:
- @5%: Apical side senses the lumen
- @30%: ENDOCRINE → blood → distant target
- @50%: PARACRINE → diffusion → neighbor cell
- @68%: NEUROCRINE → nerve ending
- @85%: Route is context-dependent
Signals:
- @30%: endocrine (blood) travels L → hypo
- @50%: paracrine travels EC → neuron
- @68%: neurocrine travels neuron → EC

## s03 — Gastrin and the acid-secretion pathway
Camera: [-4, 1, 12] → [-3.8, 0.8, 7] (x, z, distance)
Cells shown: G, ECL, parietal
On-screen bullets:
- @3%: Source: G cells, gastric antrum
- @15%: Stimuli: peptides · distension · vagus (GRP)
- @40%: Gastrin → CCK-B on parietal cells (direct)
- @52%: Gastrin → ECL cell → histamine → H2 (paracrine)
- @75%: Trophic to gastric mucosa
- @88%: Clinical: Zollinger-Ellison syndrome
Signals:
- @35%: gastrin travels G → parietal
- @50%: gastrin travels G → ECL
- @58%: histamine travels ECL → parietal

## s04 — Local brakes on acid: somatostatin and feedback
Camera: [-4, 1, 10] → [-3.8, 0.8, 7] (x, z, distance)
Cells shown: G, D, ECL, parietal
On-screen bullets:
- @5%: Low antral pH → D cell → somatostatin (paracrine)
- @30%: ↓ gastrin · ↓ histamine · ↓ parietal cell acid
- @60%: Histamine & somatostatin = local mediators
- @82%: H2 blockers · proton pump inhibitors
Signals:
- @25%: somatostatin travels D → G
- @33%: somatostatin travels D → ECL
- @42%: somatostatin travels D → parietal

## s05 — Secretin: neutralizing the acid
Camera: [-1.2, -0.8, 13] → [0.2, -0.8, 9] (x, z, distance)
Cells shown: S, pancreas_duct, bile
On-screen bullets:
- @3%: Source: S cells, duodenum
- @12%: Stimulus: acidic chyme (low duodenal pH)
- @30%: Pancreatic ducts → HCO₃⁻-rich fluid
- @45%: Biliary ducts → HCO₃⁻-rich bile
- @60%: Slows gastric emptying · ↓ acid
- @82%: Clinical: cystic fibrosis (CFTR)
Signals:
- @30%: secretin travels S → pancreas_duct
- @45%: secretin travels S → bile
- @55%: HCO₃⁻ travels pancreas_duct → duodenum

## s06 — Cholecystokinin: fat, protein, bile, enzymes
Camera: [-1, -0.5, 13] → [0.3, -0.5, 9] (x, z, distance)
Cells shown: I, acinar, gallbladder, oddi
On-screen bullets:
- @3%: Source: I cells, duodenum / jejunum
- @15%: Stimuli: fatty acids · peptides · amino acids
- @33%: Pancreatic acinar cells → enzymes
- @48%: Gallbladder contracts · sphincter of Oddi relaxes
- @62%: Slows gastric emptying · satiation
- @80%: CCK = enzymes · secretin = bicarbonate
Signals:
- @33%: CCK travels I → acinar
- @48%: CCK travels I → gallbladder
- @58%: bile travels gallbladder → oddi
- @70%: CCK travels I → stomach

## s07 — GIP and the incretin effect
Camera: [0.5, -1.5, 13] → [1.2, -1.2, 8] (x, z, distance)
Cells shown: K, beta
On-screen bullets:
- @3%: Source: K cells, duodenum / proximal jejunum
- @15%: Stimuli: glucose · fatty acids · amino acids
- @33%: Incretin: ↑ glucose-dependent insulin release
- @55%: Oral glucose > IV glucose: insulin response
- @75%: Old name: gastric inhibitory peptide
- @88%: Insulin = pancreatic hormone
Signals:
- @33%: GIP travels K → beta

## s08 — Motilin and the migrating motor complex
Camera: [0, -0.8, 16] → [1.5, -1.5, 12] (x, z, distance)
Cells shown: Mo
On-screen bullets:
- @5%: Fasting state: gut is quiet between waves
- @20%: Motilin: cyclic release from Mo cells
- @40%: Migrating motor complex sweeps distally
- @62%: Recurs ≈ every 90–120 min (variable)
- @78%: Food → MMC stops, fed pattern
- @90%: Erythromycin = motilin agonist
Signals:
- @35%: motilin travels Mo → stomach
- @42%: MMC wave → travels Mo → ileum

## s09 — Ghrelin: the hunger signal
Camera: [-2.5, 1.5, 14] → [0, 1.5, 13] (x, z, distance)
Cells shown: X, hypo
On-screen bullets:
- @5%: Source: X/A-like cells, gastric fundus
- @20%: ↑ fasting / pre-meal · ↓ after nutrients
- @40%: Acylated ghrelin → GHSR1a
- @55%: Hypothalamus: ↑ appetite
- @70%: ↑ growth hormone release
- @82%: Pancreatic ε-cells: minor source only
Signals:
- @40%: ghrelin travels X → hypo

## s10 — GLP-1: incretin, brake, and satiety
Camera: [2, -1.5, 16] → [2.5, -0.5, 13] (x, z, distance)
Cells shown: L, beta, hypo
On-screen bullets:
- @3%: Source: L cells, distal ileum / colon
- @15%: Stimuli: carbohydrate · fat
- @30%: ↑ insulin · ↓ glucagon (glucose-dependent)
- @50%: Slows gastric emptying · satiety
- @70%: DPP-4 degrades it within minutes
- @85%: DPP-4 inhibitors · GLP-1 agonists
Signals:
- @30%: GLP-1 travels L → beta
- @50%: GLP-1 travels L → stomach
- @56%: GLP-1 travels L → hypo

## s11 — GLP-2, PYY, oxyntomodulin and friends
Camera: [4, -1.5, 12] → [4.5, -1.5, 9] (x, z, distance)
Cells shown: L, hypo
On-screen bullets:
- @4%: GLP-2: trophic · barrier · blood flow
- @25%: PYY: ileal brake · satiety
- @55%: Oxyntomodulin ≠ GLP-1 ≠ GLP-2 ≠ glicentin
- @72%: Neurotensin (N cells): advanced
- @85%: Pancreatic polypeptide: islet PP cells
Signals:
- @20%: GLP-2 travels L → ileum
- @30%: PYY ileal brake travels L → stomach
- @45%: PYY travels L → hypo
- @58%: oxyntomodulin travels L → hypo

## s12 — Local mediators, neurocrines, guanylin
Camera: [3, -1.5, 10] → [3.3, -1.8, 7] (x, z, distance)
Cells shown: EC, neuron
On-screen bullets:
- @4%: Serotonin (EC cells): peristaltic reflex
- @22%: ACh · substance P: contract / secrete
- @40%: VIP · NO: relax · VIP: ↑ secretion
- @57%: Enkephalins: ↓ motility (opioids → constipation)
- @72%: GRP → gastrin release
- @84%: Guanylin / uroguanylin → GC-C → cGMP
Signals:
- @15%: 5-HT travels EC → neuron
- @28%: ACh · SP travels neuron → ileum
- @45%: VIP · NO travels neuron → ileum
- @60%: enkephalin travels neuron → ileum

## s13 — One meal: from fasting to postprandial
Camera: [0.5, 1.2, 17] → [0.5, 1.2, 15] (x, z, distance)
Cells shown: Mo, X, G, ECL, parietal, S, I, K, L, beta, hypo
On-screen bullets:
- @5%: FASTING: motilin → MMC · ghrelin ↑
- @28%: GASTRIC: gastrin → histamine → acid · ghrelin ↓
- @45%: DUODENAL: secretin · CCK · GIP
- @68%: BRAKES: somatostatin · CCK · secretin
- @80%: ILEAL: GLP-1 · PYY · GLP-2 → satiety
- @93%: Fasting returns → cycle repeats
Signals:
- @8%: motilin travels Mo → stomach
- @15%: ghrelin travels X → hypo
- @30%: gastrin travels G → parietal
- @50%: secretin travels S → pancreas_duct
- @55%: CCK travels I → acinar
- @60%: GIP travels K → beta
- @78%: GLP-1 / PYY travels L → hypo
- @86%: ileal brake travels L → stomach

## s14 — Summary, clinical links, and what is NOT a GI hormone
Camera: [0.5, 1.2, 17] → [0.5, 1.2, 16] (x, z, distance)
Cells shown: organ labels only
On-screen bullets:
- @3%: Gastrin ↑acid · Secretin ↑HCO₃⁻ · CCK ↑enzymes/bile
- @20%: GIP + GLP-1 = incretins · Motilin = MMC
- @35%: Ghrelin = hunger · PYY/GLP-1/CCK = satiety
- @50%: Local: somatostatin · histamine
- @60%: NOT GI hormones: aldosterone · cortisol · adrenaline · estrogen · vit D/PTH · insulin · glucagon
- @82%: Clinical: ZES · PPI · DPP-4i · GLP-1 RA · teduglutide
Signals:


import csv, json, pathlib
root=pathlib.Path(__file__).resolve().parent.parent
S=json.load(open(root/"02_content/segments.json")); D=json.load(open(root/"06_audio/durations.json"))
# name, abbr, class, source, stimulus, inhibitors, route, targets, actions, purpose, interactions, priority, segment, visual
M=[
("Gastrin","","Classical endocrine","G cells, gastric antrum (some duodenal)","Peptides/amino acids, distension, vagal GRP","Low antral pH via D-cell somatostatin","Endocrine","Parietal cells (CCK2), ECL cells","↑ acid directly and via histamine; trophic","Acid for protein digestion","ECL histamine; somatostatin feedback","Core","s03","Antral G cell → parietal/ECL"),
("Cholecystokinin","CCK","Classical endocrine","I cells, duodenum/jejunum","Long-chain fatty acids, peptides/amino acids","—","Endocrine (+ vagal afferent component)","Pancreatic acini, gallbladder, Oddi, stomach","↑ enzyme secretion; gallbladder contraction; Oddi relaxation; slows emptying; satiation","Match enzymes/bile to fat & protein load","Potentiates secretin","Core","s06","I cell → acini, gallbladder"),
("Secretin","","Classical endocrine","S cells, duodenum","Duodenal acid (low pH)","—","Endocrine","Pancreatic & biliary duct cells, stomach","↑ HCO3- fluid; ↓ gastric acid/emptying","Neutralize chyme","Potentiated by CCK","Core","s05","S cell → ducts; pH colour change"),
("Glucose-dependent insulinotropic polypeptide","GIP","Classical endocrine","K cells, duodenum/proximal jejunum","Glucose, fatty acids, amino acids","—","Endocrine","Pancreatic beta cells, adipose","Incretin: ↑ glucose-dependent insulin","Pre-empt nutrient load","With GLP-1 (incretin effect)","Core","s07","K cell → beta cell"),
("Motilin","","Classical endocrine","Mo cells, upper small intestine","Fasting, cyclic","Feeding","Endocrine","Gut smooth muscle/enteric neurons","Triggers/coordinates MMC","Interdigestive housekeeping","Opposed by fed state","Core","s08","MMC wave"),
("Ghrelin","","Other gut-derived peptide","X/A-like cells, gastric fundus","Fasting / pre-meal","Nutrient ingestion","Endocrine (+ local/neural)","Hypothalamus (GHSR1a), pituitary","↑ appetite, ↑ GH release","Meal initiation","Opposes satiety signals","Core","s09","Fundus → hypothalamus"),
("Glucagon-like peptide-1","GLP-1","Other gut-derived peptide","L cells, distal ileum/colon","Carbohydrate, fat","DPP-4 degradation","Endocrine/paracrine/neural","Beta & alpha cells, stomach, brain","↑ insulin, ↓ glucagon, slows emptying, satiety","Incretin and brake","With GIP","Core","s10","L cell → pancreas, stomach, brain"),
("Glucagon-like peptide-2","GLP-2","Other gut-derived peptide","L cells","Nutrients","DPP-4","Endocrine/paracrine","Intestinal mucosa","Trophic, barrier, ↑ blood flow","Mucosal adaptation","—","Supporting","s11","L cell → villi"),
("Peptide YY","PYY","Other gut-derived peptide","L cells, ileum/colon","Nutrients, esp. fat","—","Endocrine/neural","Stomach, gut, brain","Ileal brake, satiety","Slow transit when nutrients reach distal gut","With GLP-1","Supporting","s11","L cell → stomach/brain"),
("Oxyntomodulin","","Other gut-derived peptide","L cells","Nutrients","—","Endocrine","GLP-1R/glucagon receptor","↓ appetite; ↓ gastric acid","Satiety","Proglucagon product ≠ GLP-1","Supporting","s11","L cell → brain"),
("Glicentin","","Other gut-derived peptide","L cells","Nutrients","—","Endocrine","Less defined","Physiological role less clear","—","Proglucagon product","Advanced","s11","Verbal mention"),
("Neurotensin","","Other gut-derived peptide","N cells, ileum","Fat","—","Endocrine/paracrine","Gut","Modulates motility (advanced)","—","—","Advanced","s11","Verbal mention"),
("Pancreatic polypeptide","PP","Pancreatic partner","PP cells of islets","Meal, vagus","—","Endocrine","Pancreas, gallbladder","↓ exocrine secretion","—","—","Advanced","s11","Boundary note"),
("Somatostatin","","Paracrine mediator","D cells (stomach/gut), delta cells","Low pH, nutrients","—","Paracrine","G, ECL, parietal cells","Inhibits gastrin, histamine, acid","Feedback on acid","—","Core","s04","D cell → G/ECL/parietal"),
("Histamine","","Paracrine mediator","ECL cells","Gastrin, ACh","Somatostatin","Paracrine","Parietal cells (H2)","↑ acid","Amplify acid secretion","Gastrin","Core","s03","ECL → parietal"),
("Serotonin","5-HT","Paracrine mediator","Enterochromaffin cells","Mechanical/chemical stimuli","—","Paracrine","Enteric/sensory neurons","Peristaltic reflex, secretion","Motility initiation","—","Supporting","s12","EC → neuron"),
("GRP","","Enteric neurocrine","Vagal/enteric neurons","Vagal stimulation","—","Neurocrine","G cells","↑ gastrin release","Cephalic/gastric phase","Gastrin","Supporting","s12","Verbal"),
("VIP","","Enteric neurocrine","Enteric neurons","Neural","—","Neurocrine","Smooth muscle, epithelium","Relax; ↑ secretion","Receptive relaxation, secretion","NO","Supporting","s12","Neuron → ileum"),
("Substance P","","Enteric neurocrine","Enteric neurons","Neural","—","Neurocrine","Smooth muscle","Contraction","Motility","ACh","Supporting","s12","Neuron → ileum"),
("Enkephalins","","Enteric neurocrine","Enteric neurons","Neural","—","Neurocrine","Muscle/epithelium","↓ motility & secretion","Brake","Opioids","Supporting","s12","Neuron → ileum"),
("Acetylcholine","ACh","Enteric neurocrine","Cholinergic neurons","Neural","—","Neurocrine","Muscle, glands","Contraction, secretion","Motility","—","Supporting","s12","Neuron → ileum"),
("Nitric oxide","NO","Enteric neurocrine","Nitrergic neurons","Neural","—","Neurocrine","Smooth muscle","Relaxation","Sphincter/receptive relaxation","VIP","Supporting","s12","Neuron → ileum"),
("Guanylin / uroguanylin","","Specialised epithelial peptides","Intestinal epithelium","Salt/luminal signals","—","Paracrine/luminal","Enterocyte GC-C","↑ cGMP → Cl- & fluid secretion","Fluid homeostasis","—","Advanced","s12","Verbal"),
("Insulin","","Pancreatic partner (not GI)","Beta cells","Glucose + incretins","—","Endocrine","Metabolic tissues","↓ blood glucose","—","GIP, GLP-1","Core boundary","s07","Boundary note"),
("Glucagon","","Pancreatic partner (not GI)","Alpha cells","Low glucose","GLP-1","Endocrine","Liver","↑ blood glucose","—","GLP-1 suppresses","Core boundary","s10","Boundary note"),
("Aldosterone, glucocorticoids, epinephrine, estrogen, vit D/PTH","","Systemic hormones acting on gut (not GI)","Adrenal, ovary, kidney, parathyroid","—","—","Endocrine","Intestinal epithelium/bile","Modulate Na+/water/Ca2+ absorption, bile","—","—","Sidebar","s14","Verbal"),
("EXCLUDED / ADVANCED-ONLY: villikinin, INSL5, gastric leptin","","Historical or weakly evidenced","","","","","","Not taught as established","","","Excluded","—","Not shown")]
H=["name","abbreviation","classification","source","stimulus","inhibitors_feedback","route","targets","actions","purpose","interactions","priority","segment","visual"]
with open(root/"02_content/coverage_matrix.csv","w",newline="") as f: w=csv.writer(f); w.writerow(H); w.writerows(M)
with open(root/"01_evidence/claim-register.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["claim_id","claim","category","source","locator","status","confidence","conditions_or_units","visual_consequence","limitations"])
    for i,m in enumerate(M[:-1],1):
        w.writerow([f"C{i:03d}",f"{m[0]}: source {m[3]}; stimulus {m[4]}; actions {m[8]}","physiology",
          "Standard physiology textbook content (model knowledge); NOT re-checked against a cited source in this session","—","VERIFY","medium","qualitative only","See visual column of coverage_matrix","Needs source check against e.g. Boron & Boulpaep / Guyton & Hall before final release"])
# narration md
with open(root/"02_content/narration_script.md","w") as f:
    f.write("# Narration script\n\n")
    for s in S: f.write(f"## {s['id']} — {s['title']}  ({D[s['id']]:.0f} s, tag: {s['tag_text']})\n\n{s['narration']}\n\n")
with open(root/"02_content/storyboard.md","w") as f:
    f.write("# Storyboard\nSchematic Blender scene (stomach, duodenum, pancreas, gallbladder, liver, ileum, brain). All positions are schematic, not to scale.\n\n")
    for s in S:
        f.write(f"## {s['id']} — {s['title']}\nCamera: {s['cam'][0]} → {s['cam'][1]} (x, z, distance)\nCells shown: {', '.join(s['show']) or 'organ labels only'}\nOn-screen bullets:\n")
        for t,b in s["bullets"]: f.write(f"- @{t:.0%}: {b}\n")
        f.write("Signals:\n")
        for e in s["events"]:
            if e["k"]=="fire": f.write(f"- @{e['t']:.0%}: {e['label']} travels {e['frm']} → {e['to']}\n")
        f.write("\n")
with open(root/"03_mechanisms/graph-specs/graph_status.md","w") as f:
    f.write("# Graph specifications\nNo quantitative graphs were produced. No source data were gathered, and the skill forbids invented numeric curves.\nPlanned conceptual graphs (NOT GENERATED): oral vs IV glucose insulin response (incretin effect); ghrelin pre/post meal; MMC cycle. Any future version must be labelled schematic with no numeric axes.\n")
with open(root/"04_assets/asset_manifest.csv","w") as f:
    f.write("asset,type,origin,license\nAll 3D geometry,Blender primitives,generated by scripts/render_segment.py,original (no third-party assets)\nFont in 3D labels,Blender bundled font,Blender 5.3.1,GPL/bundled-font license\nOverlay font,DejaVu Sans,system package,Bitstream Vera/DejaVu license\nNarration audio,TTS,Fish Audio API model s2.1-pro-free (default voice),Check Fish Audio terms for the free tier before public/commercial use\n")
print("docs ok")

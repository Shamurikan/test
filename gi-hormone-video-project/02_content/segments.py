"""Source of truth for the video: narration, on-screen text, and Blender events.
Event times are fractions (0-1) of each segment's narration duration.
Run: python3 02_content/segments.py  -> writes 02_content/segments.json"""
import json, pathlib

GOLD=(1,.78,.1); CYAN=(.2,.85,1); ORANGE=(1,.5,.1); MAG=(.95,.2,.75); GREEN=(.3,.9,.35)
PINK=(1,.35,.5); LIME=(.7,.95,.2); PURPLE=(.65,.45,1); WHITE=(.9,.95,1); RED=(1,.2,.2); BLUE=(.35,.55,1)
TAGS={"E":"CLASSICAL ENDOCRINE GI HORMONE","G":"OTHER GUT-DERIVED PEPTIDE","P":"PARACRINE / LOCAL MEDIATOR",
      "N":"ENTERIC NEUROCRINE","X":"PANCREATIC PARTNER (NOT A GI HORMONE)","S":"SYNTHESIS","I":"INTRODUCTION"}

def F(t,frm,to,color,label,d=0.12): return dict(k="fire",t=t,frm=frm,to=to,color=color,label=label,d=d)
def P(t,a,color): return dict(k="pulse",t=t,a=a,color=color)
def C(t,a,color): return dict(k="color",t=t,a=a,color=color)

S=[]
S.append(dict(id="s01",title="The GI tract as a regulatory organ",tag="I",level="core",organ_labels=True,
 narration="After a meal, your gut does far more than digest. It senses what has arrived, and it sends chemical signals that coordinate acid, enzymes, bile, motility, absorption, and even hunger. This video follows one meal from fasting to the fed state. First, a warning about vocabulary. There is no single agreed list of all gastrointestinal hormones. We will keep the groups apart. Classical endocrine hormones are gastrin, cholecystokinin, secretin, GIP, and motilin. Other gut-derived peptides include ghrelin, the proglucagon products, and peptide YY. Somatostatin, histamine, and serotonin act locally. Enteric neurocrines are released by nerves. Insulin and glucagon belong to the pancreatic islets. Bile acids and short-chain fatty acids are signals, but not hormones.",
 bullets=[(0.02,"Follow one meal: fasting → fed"),(0.35,"Classical endocrine: gastrin · CCK · secretin · GIP · motilin"),(0.55,"Other gut peptides: ghrelin · GLP-1 · GLP-2 · PYY · oxyntomodulin"),(0.7,"Local: somatostatin · histamine · serotonin"),(0.82,"Neurocrines: VIP · GRP · substance P · enkephalins · ACh · NO"),(0.92,"Insulin & glucagon = pancreatic partners")],
 cam=([0.5,1.2,17],[0.5,1.2,16]),show=[],events=[P(.1,"stomach",WHITE),P(.2,"duodenum",WHITE),P(.3,"pancreas",WHITE)]))

S.append(dict(id="s02",title="Enteroendocrine cells and signaling routes",tag="I",level="core",
 narration="Enteroendocrine cells are scattered in the epithelium of the stomach and intestine. Their apical surface samples the lumen, detecting nutrients, acid, and other chemicals. In response they release peptides from their basolateral side. The route matters. In endocrine signaling, the peptide enters the blood and acts on distant targets. In paracrine signaling, it diffuses a short distance to neighboring cells. In neurocrine signaling, it is released by a nerve ending. Some peptides use more than one route, so the label depends on context. Throughout this video, we will name the route for each signal.",
 bullets=[(0.05,"Apical side senses the lumen"),(0.3,"ENDOCRINE → blood → distant target"),(0.5,"PARACRINE → diffusion → neighbor cell"),(0.68,"NEUROCRINE → nerve ending"),(0.85,"Route is context-dependent")],
 cam=([-0.3,-2.2,9],[0.3,-2.6,6]),show=["EC","L","neuron","hypo"],
 events=[F(.30,"L","hypo",GREEN,"endocrine (blood)",.2),F(.5,"EC","neuron",BLUE,"paracrine",.12),F(.68,"neuron","EC",PURPLE,"neurocrine",.12)]))

S.append(dict(id="s03",title="Gastrin and the acid-secretion pathway",tag="E",level="core",
 narration="Gastrin comes from G cells, mostly in the gastric antrum. Peptides and amino acids in the stomach, gastric distension, and vagal stimulation through gastrin-releasing peptide all trigger its release. Gastrin travels through the blood and acts on two targets. It binds CCK-B receptors on parietal cells to stimulate acid directly. More importantly, it stimulates ECL cells to release histamine. Histamine is paracrine. It acts on H2 receptors on parietal cells, increasing hydrochloric acid secretion. Gastrin also has a trophic effect on gastric mucosa. Clinically, a gastrin-secreting tumor causes Zollinger-Ellison syndrome, with severe acid hypersecretion and ulcers.",
 bullets=[(0.03,"Source: G cells, gastric antrum"),(0.15,"Stimuli: peptides · distension · vagus (GRP)"),(0.4,"Gastrin → CCK-B on parietal cells (direct)"),(0.52,"Gastrin → ECL cell → histamine → H2 (paracrine)"),(0.75,"Trophic to gastric mucosa"),(0.88,"Clinical: Zollinger-Ellison syndrome")],
 cam=([-4,1,12],[-3.8,0.8,7]),show=["G","ECL","parietal"],
 events=[P(.15,"G",GOLD),F(.35,"G","parietal",GOLD,"gastrin",.15),F(.5,"G","ECL",GOLD,"gastrin",.1),F(.58,"ECL","parietal",BLUE,"histamine",.1),C(.68,"parietal",RED),P(.7,"parietal",RED)]))

S.append(dict(id="s04",title="Local brakes on acid: somatostatin and feedback",tag="P",level="core",
 narration="Acid secretion must also be switched off. As luminal acidity rises in the antrum, D cells release somatostatin. Somatostatin is a paracrine signal. It inhibits gastrin release from G cells, inhibits histamine release from ECL cells, and acts directly on parietal cells. This is classic negative feedback, and it prevents the stomach from over-acidifying itself. Histamine and somatostatin illustrate why local mediators must not be confused with classical hormones. They act over very short distances, and they are essential to the regulation. Drugs make the same point. H2 blockers block the histamine receptor, while proton pump inhibitors block the parietal cell acid pump.",
 bullets=[(0.05,"Low antral pH → D cell → somatostatin (paracrine)"),(0.3,"↓ gastrin · ↓ histamine · ↓ parietal cell acid"),(0.6,"Histamine & somatostatin = local mediators"),(0.82,"H2 blockers · proton pump inhibitors")],
 cam=([-4,1,10],[-3.8,0.8,7]),show=["G","D","ECL","parietal"],
 events=[C(.05,"parietal",RED),P(.12,"D",BLUE),F(.25,"D","G",BLUE,"somatostatin",.12),F(.33,"D","ECL",BLUE,"somatostatin",.1),F(.42,"D","parietal",BLUE,"somatostatin",.12),C(.5,"parietal",WHITE)]))

S.append(dict(id="s05",title="Secretin: neutralizing the acid",tag="E",level="core",
 narration="Secretin comes from S cells of the duodenum. Its central stimulus is acid. When acidic chyme leaves the stomach and the duodenal pH falls, S cells release secretin into the blood. Secretin acts on pancreatic duct cells to produce a watery, bicarbonate-rich fluid. It also stimulates bicarbonate-rich bile from the biliary ducts. It reduces gastric acid delivery by inhibiting gastric secretion and slowing emptying. The purpose is clear. Bicarbonate neutralizes the acid, protects the mucosa, and raises the pH to a range where pancreatic enzymes work. Secretin and CCK potentiate each other. In cystic fibrosis, defective chloride channels impair this bicarbonate response.",
 bullets=[(0.03,"Source: S cells, duodenum"),(0.12,"Stimulus: acidic chyme (low duodenal pH)"),(0.3,"Pancreatic ducts → HCO₃⁻-rich fluid"),(0.45,"Biliary ducts → HCO₃⁻-rich bile"),(0.6,"Slows gastric emptying · ↓ acid"),(0.82,"Clinical: cystic fibrosis (CFTR)")],
 cam=([-1.2,-0.8,13],[0.2,-0.8,9]),show=["S","pancreas_duct","bile"],
 events=[C(.12,"duodenum",RED),P(.14,"S",CYAN),F(.3,"S","pancreas_duct",CYAN,"secretin",.15),F(.45,"S","bile",CYAN,"secretin",.15),F(.55,"pancreas_duct","duodenum",WHITE,"HCO₃⁻",.12),C(.68,"duodenum",WHITE)]))

S.append(dict(id="s06",title="Cholecystokinin: fat, protein, bile, enzymes",tag="E",level="core",
 narration="Cholecystokinin, or CCK, comes from I cells of the duodenum and jejunum. Its stimuli are long-chain fatty acids and the products of protein digestion. CCK is the main hormonal stimulus for enzyme-rich pancreatic secretion from acinar cells. It contracts the gallbladder and relaxes the sphincter of Oddi, so bile flows into the duodenum. It slows gastric emptying, which gives the intestine time to process the load, and it contributes to satiation. Remember the division of labor. CCK drives enzymes, secretin drives bicarbonate, and each potentiates the other. Gallbladder imaging with a CCK analogue is used clinically to test gallbladder emptying.",
 bullets=[(0.03,"Source: I cells, duodenum / jejunum"),(0.15,"Stimuli: fatty acids · peptides · amino acids"),(0.33,"Pancreatic acinar cells → enzymes"),(0.48,"Gallbladder contracts · sphincter of Oddi relaxes"),(0.62,"Slows gastric emptying · satiation"),(0.8,"CCK = enzymes · secretin = bicarbonate")],
 cam=([-1,-0.5,13],[0.3,-0.5,9]),show=["I","acinar","gallbladder","oddi"],
 events=[P(.15,"I",ORANGE),F(.33,"I","acinar",ORANGE,"CCK",.15),F(.48,"I","gallbladder",ORANGE,"CCK",.15),C(.52,"gallbladder",ORANGE),F(.58,"gallbladder","oddi",(.4,.9,.4),"bile",.1),F(.7,"I","stomach",ORANGE,"CCK",.18)]))

S.append(dict(id="s07",title="GIP and the incretin effect",tag="E",level="core",
 narration="Glucose-dependent insulinotropic polypeptide, or GIP, comes from K cells in the duodenum and proximal jejunum. Glucose, fatty acids, and amino acids stimulate its release. GIP was first named gastric inhibitory peptide, because at high doses it inhibits gastric acid. But in normal physiology its major role is as an incretin. It amplifies glucose-dependent insulin secretion from pancreatic beta cells. This explains the incretin effect. The same amount of glucose given by mouth causes a larger insulin response than when it is given intravenously. GIP and GLP-1 are the two principal incretins. Insulin itself is a pancreatic hormone, not a gut hormone.",
 bullets=[(0.03,"Source: K cells, duodenum / proximal jejunum"),(0.15,"Stimuli: glucose · fatty acids · amino acids"),(0.33,"Incretin: ↑ glucose-dependent insulin release"),(0.55,"Oral glucose > IV glucose: insulin response"),(0.75,"Old name: gastric inhibitory peptide"),(0.88,"Insulin = pancreatic hormone")],
 cam=([0.5,-1.5,13],[1.2,-1.2,8]),show=["K","beta"],
 events=[P(.18,"K",MAG),F(.33,"K","beta",MAG,"GIP",.2),C(.45,"beta",MAG),P(.47,"beta",MAG)]))

S.append(dict(id="s08",title="Motilin and the migrating motor complex",tag="E",level="core",
 narration="Between meals the gut is not idle. Motilin is released from endocrine cells of the upper small intestine in a cyclic pattern during fasting. It helps coordinate the migrating motor complex, a recurring wave of strong contractions that sweeps from the stomach and upper small intestine toward the ileum. This housekeeping wave clears residual food, secretions, and bacteria. It recurs roughly every ninety to one hundred and twenty minutes, but timing varies between people. When you eat, the pattern stops and is replaced by fed-state motility. Erythromycin acts as a motilin receptor agonist, which is why it can stimulate gastric emptying.",
 bullets=[(0.05,"Fasting state: gut is quiet between waves"),(0.2,"Motilin: cyclic release from Mo cells"),(0.4,"Migrating motor complex sweeps distally"),(0.62,"Recurs ≈ every 90–120 min (variable)"),(0.78,"Food → MMC stops, fed pattern"),(0.9,"Erythromycin = motilin agonist")],
 cam=([0,-0.8,16],[1.5,-1.5,12]),show=["Mo"],
 events=[P(.2,"Mo",GREEN),F(.35,"Mo","stomach",GREEN,"motilin",.15),F(.42,"Mo","ileum",GREEN,"MMC wave →",.3),C(.78,"Mo",WHITE)]))

S.append(dict(id="s09",title="Ghrelin: the hunger signal",tag="G",level="core",
 narration="Ghrelin is made mainly by X over A-like cells of the gastric fundus. Unlike most gut hormones, it rises during fasting and before expected meals, and falls after nutrients arrive. Acylation by an enzyme called GOAT activates ghrelin, which then acts on the growth hormone secretagogue receptor. In the hypothalamus it stimulates appetite circuits. It also stimulates growth hormone release and influences gastric motility. Note that your summary lists epsilon cells of the islets as the source. The pancreatic epsilon cell is only a minor source. The stomach is the main one. Ghrelin is a gut-derived peptide, not a classical GI hormone.",
 bullets=[(0.05,"Source: X/A-like cells, gastric fundus"),(0.2,"↑ fasting / pre-meal · ↓ after nutrients"),(0.4,"Acylated ghrelin → GHSR1a"),(0.55,"Hypothalamus: ↑ appetite"),(0.7,"↑ growth hormone release"),(0.82,"Pancreatic ε-cells: minor source only")],
 cam=([-2.5,1.5,14],[0,1.5,13]),show=["X","hypo"],
 events=[P(.2,"X",PINK),F(.4,"X","hypo",PINK,"ghrelin",.2),C(.6,"hypo",PINK),P(.62,"hypo",PINK)]))

S.append(dict(id="s10",title="GLP-1: incretin, brake, and satiety",tag="G",level="core",
 narration="Glucagon-like peptide one, or GLP-1, comes from L cells, which are most numerous in the distal small intestine and colon. Carbohydrates and fats stimulate its release, partly through neural and proximal signals. GLP-1 enhances glucose-dependent insulin secretion, suppresses glucagon, slows gastric emptying, and promotes satiety. It is the second principal incretin. Native GLP-1 is rapidly degraded by the enzyme DPP-4, so its half-life is only minutes. That explains two drug classes: DPP-4 inhibitors, which preserve native GLP-1, and GLP-1 receptor agonists, which resist degradation. Tirzepatide acts on both the GIP and GLP-1 receptors.",
 bullets=[(0.03,"Source: L cells, distal ileum / colon"),(0.15,"Stimuli: carbohydrate · fat"),(0.3,"↑ insulin · ↓ glucagon (glucose-dependent)"),(0.5,"Slows gastric emptying · satiety"),(0.7,"DPP-4 degrades it within minutes"),(0.85,"DPP-4 inhibitors · GLP-1 agonists")],
 cam=([2,-1.5,16],[2.5,-0.5,13]),show=["L","beta","hypo"],
 events=[P(.15,"L",LIME),F(.3,"L","beta",LIME,"GLP-1",.2),C(.4,"beta",LIME),F(.5,"L","stomach",LIME,"GLP-1",.25),F(.56,"L","hypo",LIME,"GLP-1",.25)]))

S.append(dict(id="s11",title="GLP-2, PYY, oxyntomodulin and friends",tag="G",level="supporting",
 narration="Several more peptides come from L cells. GLP-2 is a trophic signal. It promotes mucosal growth, absorptive capacity, barrier function, and blood flow. Teduglutide, a GLP-2 analogue, is used in short bowel syndrome. Peptide YY rises after meals, especially fatty meals. It mediates the ileal brake, slowing gastric emptying and intestinal transit when nutrients reach the distal gut, and it promotes satiety. Oxyntomodulin and glicentin are other proglucagon products, and they are distinct from GLP-1 and GLP-2. Oxyntomodulin reduces appetite. Neurotensin, released from N cells, is a further advanced example. Pancreatic polypeptide is pancreatic in origin.",
 bullets=[(0.04,"GLP-2: trophic · barrier · blood flow"),(0.25,"PYY: ileal brake · satiety"),(0.55,"Oxyntomodulin ≠ GLP-1 ≠ GLP-2 ≠ glicentin"),(0.72,"Neurotensin (N cells): advanced"),(0.85,"Pancreatic polypeptide: islet PP cells")],
 cam=([4,-1.5,12],[4.5,-1.5,9]),show=["L","hypo"],
 events=[P(.1,"L",GREEN),F(.2,"L","ileum",GREEN,"GLP-2",.1),F(.3,"L","stomach",PURPLE,"PYY ileal brake",.25),F(.45,"L","hypo",PURPLE,"PYY",.2),F(.58,"L","hypo",LIME,"oxyntomodulin",.2)]))

S.append(dict(id="s12",title="Local mediators, neurocrines, guanylin",tag="N",level="supporting",
 narration="The wider network includes serotonin, released by enterochromaffin cells. It acts as a paracrine signal on enteric and sensory nerves and drives the peristaltic reflex. Enteric neurons use several transmitters. Acetylcholine and substance P stimulate contraction and secretion. Vasoactive intestinal peptide and nitric oxide relax smooth muscle, and VIP also stimulates intestinal secretion. Enkephalins inhibit motility and secretion, which is why opioids cause constipation. Gastrin-releasing peptide, a bombesin-like peptide, drives gastrin release. Finally, guanylin and uroguanylin activate guanylate cyclase C on enterocytes, raising cGMP and chloride secretion. Linaclotide targets this pathway.",
 bullets=[(0.04,"Serotonin (EC cells): peristaltic reflex"),(0.22,"ACh · substance P: contract / secrete"),(0.4,"VIP · NO: relax · VIP: ↑ secretion"),(0.57,"Enkephalins: ↓ motility (opioids → constipation)"),(0.72,"GRP → gastrin release"),(0.84,"Guanylin / uroguanylin → GC-C → cGMP")],
 cam=([3,-1.5,10],[3.3,-1.8,7]),show=["EC","neuron"],
 events=[P(.08,"EC",BLUE),F(.15,"EC","neuron",BLUE,"5-HT",.12),F(.28,"neuron","ileum",PURPLE,"ACh · SP",.12),F(.45,"neuron","ileum",WHITE,"VIP · NO",.12),F(.6,"neuron","ileum",RED,"enkephalin",.12)]))

S.append(dict(id="s13",title="One meal: from fasting to postprandial",tag="S",level="core",organ_labels=True,
 narration="Now we integrate. In the fasting state, motilin drives the migrating motor complex and ghrelin builds appetite. You eat. The sight and smell of food activate the vagus. Peptides in the antrum release gastrin, histamine drives acid secretion, and ghrelin falls. Acidic chyme reaches the duodenum. Secretin releases bicarbonate, CCK delivers enzymes and bile, and GIP primes the beta cells. Somatostatin and the duodenal signals brake gastric acid and emptying. As nutrients reach the ileum, GLP-1 and PYY extend the brake, promote satiety, and GLP-2 supports the mucosa. Later, fasting returns, and the cycle begins again.",
 bullets=[(0.05,"FASTING: motilin → MMC · ghrelin ↑"),(0.28,"GASTRIC: gastrin → histamine → acid · ghrelin ↓"),(0.45,"DUODENAL: secretin · CCK · GIP"),(0.68,"BRAKES: somatostatin · CCK · secretin"),(0.8,"ILEAL: GLP-1 · PYY · GLP-2 → satiety"),(0.93,"Fasting returns → cycle repeats")],
 cam=([0.5,1.2,17],[0.5,1.2,15]),show=["Mo","X","G","ECL","parietal","S","I","K","L","beta","hypo"],
 events=[F(.08,"Mo","stomach",GREEN,"motilin",.1),F(.15,"X","hypo",PINK,"ghrelin",.1),F(.3,"G","parietal",GOLD,"gastrin",.08),C(.38,"parietal",RED),F(.5,"S","pancreas_duct",CYAN,"secretin",.08),F(.55,"I","acinar",ORANGE,"CCK",.08),F(.6,"K","beta",MAG,"GIP",.08),F(.78,"L","hypo",LIME,"GLP-1 / PYY",.12),F(.86,"L","stomach",PURPLE,"ileal brake",.1)]))

S.append(dict(id="s14",title="Summary, clinical links, and what is NOT a GI hormone",tag="S",level="core",
 narration="Let us consolidate. Gastrin raises acid. Secretin raises bicarbonate. CCK raises enzymes and bile. GIP and GLP-1 are incretins. Motilin runs the fasting housekeeping wave. Ghrelin drives hunger. PYY, GLP-1, and CCK promote satiety. Somatostatin and histamine are local mediators. Aldosterone, glucocorticoids, epinephrine, estrogen, vitamin D with parathyroid hormone, insulin, and glucagon all influence the gut, but they are systemic or pancreatic hormones, not gastrointestinal hormones. Key clinical links are Zollinger-Ellison syndrome, proton pump inhibitors, H2 blockers, cystic fibrosis, DPP-4 inhibitors, GLP-1 agonists, teduglutide, and erythromycin as a prokinetic. Thank you for watching.",
 bullets=[(0.03,"Gastrin ↑acid · Secretin ↑HCO₃⁻ · CCK ↑enzymes/bile"),(0.2,"GIP + GLP-1 = incretins · Motilin = MMC"),(0.35,"Ghrelin = hunger · PYY/GLP-1/CCK = satiety"),(0.5,"Local: somatostatin · histamine"),(0.6,"NOT GI hormones: aldosterone · cortisol · adrenaline · estrogen · vit D/PTH · insulin · glucagon"),(0.82,"Clinical: ZES · PPI · DPP-4i · GLP-1 RA · teduglutide")],
 cam=([0.5,1.2,17],[0.5,1.2,16]),show=[],organ_labels=True,events=[P(.1,"stomach",GOLD),P(.2,"pancreas",CYAN),P(.3,"gallbladder",ORANGE)]))

for s in S: s["tag_text"]=TAGS[s["tag"]]
pathlib.Path(__file__).with_name("segments.json").write_text(json.dumps(S,indent=1,ensure_ascii=False))
print(len(S),"segments")

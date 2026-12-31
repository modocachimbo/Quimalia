// categoría | nombre | SMILES | grupo funcional
const BANCO = `
Alcanos|metano|C|alcano
Alcanos|etano|CC|alcano
Alcanos|propano|CCC|alcano
Alcanos|butano|CCCC|alcano
Alcanos|pentano|CCCCC|alcano
Alcanos|hexano|CCCCCC|alcano
Alcanos|heptano|CCCCCCC|alcano
Alcanos|octano|CCCCCCCC|alcano
Alcanos|2-metilpropano|CC(C)C|alcano
Alcanos|2-metilbutano|CCC(C)C|alcano
Alcanos|2,2-dimetilpropano|CC(C)(C)C|alcano
Alcanos|2,3-dimetilbutano|CC(C)C(C)C|alcano
Alcanos|3-metilpentano|CCC(C)CC|alcano
Alcanos|3-etilhexano|CCCC(CC)CC|alcano
Alcanos|2,2,4-trimetilpentano|CC(C)CC(C)(C)C|alcano
Cicloalcanos|ciclopropano|C1CC1|cicloalcano
Cicloalcanos|ciclobutano|C1CCC1|cicloalcano
Cicloalcanos|ciclopentano|C1CCCC1|cicloalcano
Cicloalcanos|ciclohexano|C1CCCCC1|cicloalcano
Cicloalcanos|metilciclohexano|CC1CCCCC1|cicloalcano
Cicloalcanos|1,2-dimetilciclopentano|CC1CCCC1C|cicloalcano
Alquenos|eteno|C=C|alqueno
Alquenos|propeno|CC=C|alqueno
Alquenos|but-1-eno|CCC=C|alqueno
Alquenos|trans-but-2-eno|C/C=C/C|alqueno
Alquenos|cis-but-2-eno|C/C=C\\C|alqueno
Alquenos|2-metilpropeno|CC(C)=C|alqueno
Alquenos|buta-1,3-dieno|C=CC=C|dieno
Alquenos|2-metilbuta-1,3-dieno|C=C(C)C=C|dieno
Alquenos|ciclohexeno|C1CCC=CC1|cicloalqueno
Alquinos|etino|C#C|alquino
Alquinos|propino|CC#C|alquino
Alquinos|but-1-ino|CCC#C|alquino
Alquinos|but-2-ino|CC#CC|alquino
Alquinos|pent-2-ino|CCC#CC|alquino
Alquinos|3-metilbut-1-ino|CC(C)C#C|alquino
Aromáticos|benceno|c1ccccc1|aromático
Aromáticos|tolueno|Cc1ccccc1|aromático
Aromáticos|etilbenceno|CCc1ccccc1|aromático
Aromáticos|o-xileno|Cc1ccccc1C|aromático
Aromáticos|m-xileno|Cc1cccc(C)c1|aromático
Aromáticos|p-xileno|Cc1ccc(C)cc1|aromático
Aromáticos|estireno|C=Cc1ccccc1|aromático
Aromáticos|clorobenceno|Clc1ccccc1|haluro de arilo
Aromáticos|nitrobenceno|O=[N+]([O-])c1ccccc1|nitroderivado
Aromáticos|naftaleno|c1ccc2ccccc2c1|aromático
Aromáticos|antraceno|c1ccc2cc3ccccc3cc2c1|aromático
Aromáticos|bifenilo|c1ccccc1-c1ccccc1|aromático
Alcoholes y fenoles|metanol|CO|alcohol
Alcoholes y fenoles|etanol|CCO|alcohol
Alcoholes y fenoles|propan-1-ol|CCCO|alcohol
Alcoholes y fenoles|propan-2-ol|CC(O)C|alcohol
Alcoholes y fenoles|butan-2-ol|CCC(C)O|alcohol
Alcoholes y fenoles|2-metilpropan-2-ol|CC(C)(C)O|alcohol
Alcoholes y fenoles|etano-1,2-diol|OCCO|diol
Alcoholes y fenoles|propano-1,2,3-triol (glicerol)|OCC(O)CO|triol
Alcoholes y fenoles|ciclohexanol|OC1CCCCC1|alcohol
Alcoholes y fenoles|alcohol bencílico|OCc1ccccc1|alcohol
Alcoholes y fenoles|fenol|Oc1ccccc1|fenol
Éteres|metoximetano|COC|éter
Éteres|metoxietano|CCOC|éter
Éteres|etoxietano|CCOCC|éter
Éteres|metoxibenceno (anisol)|COc1ccccc1|éter
Éteres|tetrahidrofurano|C1CCOC1|éter cíclico
Aldehídos|metanal|C=O|aldehído
Aldehídos|etanal|CC=O|aldehído
Aldehídos|propanal|CCC=O|aldehído
Aldehídos|butanal|CCCC=O|aldehído
Aldehídos|3-metilbutanal|CC(C)CC=O|aldehído
Aldehídos|benzaldehído|O=Cc1ccccc1|aldehído
Cetonas|propanona (acetona)|CC(C)=O|cetona
Cetonas|butanona|CCC(C)=O|cetona
Cetonas|pentan-2-ona|CCCC(C)=O|cetona
Cetonas|pentan-3-ona|CCC(=O)CC|cetona
Cetonas|ciclohexanona|O=C1CCCCC1|cetona
Cetonas|acetofenona|CC(=O)c1ccccc1|cetona
Ácidos carboxílicos|ácido metanoico|OC=O|ácido carboxílico
Ácidos carboxílicos|ácido etanoico|CC(O)=O|ácido carboxílico
Ácidos carboxílicos|ácido propanoico|CCC(O)=O|ácido carboxílico
Ácidos carboxílicos|ácido butanoico|CCCC(O)=O|ácido carboxílico
Ácidos carboxílicos|ácido etanodioico (oxálico)|OC(=O)C(O)=O|ácido dicarboxílico
Ácidos carboxílicos|ácido benzoico|OC(=O)c1ccccc1|ácido carboxílico
Ácidos carboxílicos|ácido 2-hidroxipropanoico (láctico)|CC(O)C(O)=O|hidroxiácido
Ácidos carboxílicos|ácido salicílico|OC(=O)c1ccccc1O|ácido carboxílico y fenol
Ácidos carboxílicos|ácido cítrico|OC(=O)CC(O)(CC(O)=O)C(O)=O|ácido tricarboxílico
Ésteres|metanoato de metilo|COC=O|éster
Ésteres|etanoato de metilo|COC(C)=O|éster
Ésteres|etanoato de etilo|CCOC(C)=O|éster
Ésteres|propanoato de metilo|CCC(=O)OC|éster
Ésteres|butanoato de etilo|CCCC(=O)OCC|éster
Ésteres|benzoato de metilo|COC(=O)c1ccccc1|éster
Aminas|metilamina|CN|amina primaria
Aminas|etilamina|CCN|amina primaria
Aminas|propan-2-amina|CC(C)N|amina primaria
Aminas|dimetilamina|CNC|amina secundaria
Aminas|trimetilamina|CN(C)C|amina terciaria
Aminas|anilina|Nc1ccccc1|amina aromática
Amidas y nitrilos|metanamida|NC=O|amida
Amidas y nitrilos|etanamida|CC(N)=O|amida
Amidas y nitrilos|N-metiletanamida|CNC(C)=O|amida
Amidas y nitrilos|N,N-dimetilmetanamida|CN(C)C=O|amida
Amidas y nitrilos|benzamida|NC(=O)c1ccccc1|amida
Amidas y nitrilos|urea|NC(N)=O|diamida
Amidas y nitrilos|etanonitrilo|CC#N|nitrilo
Amidas y nitrilos|propanonitrilo|CCC#N|nitrilo
Amidas y nitrilos|benzonitrilo|N#Cc1ccccc1|nitrilo
Haluros de alquilo|clorometano|CCl|haluro de alquilo
Haluros de alquilo|diclorometano|ClCCl|haluro de alquilo
Haluros de alquilo|triclorometano|ClC(Cl)Cl|haluro de alquilo
Haluros de alquilo|yodometano|CI|haluro de alquilo
Haluros de alquilo|bromoetano|CCBr|haluro de alquilo
Haluros de alquilo|1,2-dicloroetano|ClCCCl|haluro de alquilo
Haluros de alquilo|2-cloropropano|CC(C)Cl|haluro de alquilo
Haluros de alquilo|2-bromobutano|CCC(C)Br|haluro de alquilo
Heterociclos|furano|c1ccoc1|heterociclo
Heterociclos|pirrol|c1cc[nH]c1|heterociclo
Heterociclos|tiofeno|c1ccsc1|heterociclo
Heterociclos|imidazol|c1c[nH]cn1|heterociclo
Heterociclos|piridina|c1ccncc1|heterociclo
Heterociclos|pirimidina|c1cncnc1|heterociclo
Heterociclos|indol|c1ccc2[nH]ccc2c1|heterociclo
Aminoácidos|glicina|NCC(O)=O|aminoácido
Aminoácidos|L-alanina|C[C@H](N)C(O)=O|aminoácido
Aminoácidos|L-valina|CC(C)[C@H](N)C(O)=O|aminoácido
Aminoácidos|L-serina|OC[C@H](N)C(O)=O|aminoácido
Aminoácidos|L-cisteína|OC(=O)[C@@H](N)CS|aminoácido
Aminoácidos|L-fenilalanina|OC(=O)[C@@H](N)Cc1ccccc1|aminoácido
Biomoléculas y fármacos|β-D-glucopiranosa|OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O|monosacárido
Biomoléculas y fármacos|ácido ascórbico (vitamina C)|OC[C@H](O)[C@H]1OC(=O)C(O)=C1O|lactona
Biomoléculas y fármacos|adenina|Nc1ncnc2[nH]cnc12|base nitrogenada
Biomoléculas y fármacos|ácido acetilsalicílico (aspirina)|CC(=O)Oc1ccccc1C(O)=O|éster y ácido carboxílico
Biomoléculas y fármacos|paracetamol|CC(=O)Nc1ccc(O)cc1|amida y fenol
Biomoléculas y fármacos|ibuprofeno|CC(C)Cc1ccc(cc1)C(C)C(O)=O|ácido carboxílico
Biomoléculas y fármacos|cafeína|Cn1cnc2c1c(=O)n(C)c(=O)n2C|alcaloide
Biomoléculas y fármacos|nicotina|CN1CCCC1c1cccnc1|alcaloide
Biomoléculas y fármacos|vainillina|COc1cc(C=O)ccc1O|aldehído, éter y fenol
Biomoléculas y fármacos|colesterol|C[C@H](CCCC(C)C)[C@H]1CC[C@@H]2[C@@]1(CC[C@H]3[C@H]2CC=C4[C@@]3(CC[C@@H](C4)O)C)C|esterol
Inorgánicos|agua|O|óxido
Inorgánicos|amoniaco|N|hidruro
Inorgánicos|dióxido de carbono|O=C=O|óxido
Inorgánicos|peróxido de hidrógeno|OO|peróxido
Inorgánicos|ácido clorhídrico|Cl|hidrácido
Inorgánicos|ácido sulfúrico|OS(O)(=O)=O|oxoácido
Inorgánicos|ácido nítrico|O[N+]([O-])=O|oxoácido
Inorgánicos|ácido fosfórico|OP(O)(O)=O|oxoácido
Inorgánicos|ácido carbónico|OC(O)=O|oxoácido
Inorgánicos|ion amonio|[NH4+]|catión poliatómico
`.trim().split('\n').map(l => { const [cat, nombre, smi, grupo] = l.split('|'); return { cat, nombre, smi, grupo }; });

// Portado del Box Trainer (index.html, commit 0cb350a).
const R='por lado';
export const GEN={
mov:[["World's Greatest Stretch",2,"5 por lado"],["Cat-Camel",2,"10"],["Inchworm",2,"6"],["Open Book",2,"8 por lado"],["Hip CARs de pie",2,"5 por lado"],["Ankle Rocks",2,"10 por lado"],["Rotación torácica en cuadrupedia",2,"8 por lado"]],
core:[["Dead Bug",3,"6 por lado"],["Hollow Hold",3,"20 segundos"],["Bird Dog con pausa",3,"6 por lado"],["Plancha lateral",2,"20 segundos por lado"],["Pallof Press con banda",2,"8 por lado"],["Plancha",3,"30 segundos"],["Suitcase Hold",3,"20 segundos por lado"],["Glute Bridge March",3,"8 por lado"]],
est:[["Postura de niño con brazos extendidos","","45 segundos"],["Supine Spinal Twist","",'30 segundos '+R],["Estiramiento de flexores de cadera","",'30 segundos '+R],["Estiramiento de dorsales","",'30 segundos '+R],["Estiramiento de glúteos (figura 4)","",'30 segundos '+R]]};
export const P={
snatch:{n:"snatch/overhead",k:/snatch|arranque|overhead squat|ohs/i,
mov:[["OH Squat con PVC",2,"8"],["Dislocaciones de hombro con PVC",2,"10"],["Pass-through con PVC",2,"10"],["Wall Slide Escapular",2,"8"],["Sky Reaches Squat",2,"6"],["Rotación externa pasiva con palo",2,"8"]],
fort:[["Scapular Plank",3,"20 segundos"],["Floor Pullover con disco",3,"10"],["Prone Y Raises",2,"10"],["Overhead Squat con pausa (PVC)",3,"5"]],
esp:[["Snatch Balance con barra vacía",2,"5"],["Muscle Snatch con barra vacía",2,"5"],["Hang Snatch con barra vacía",2,"3"],["Snatch Pull ligero",2,"4"],["Heaving Snatch Balance",2,"4"],["Drop Snatch",2,"4"]],
est:[["Estiramiento de tríceps y dorsal en pared","",'30 segundos '+R],["Estiramiento de pectoral y hombro en pared","",'30 segundos '+R],["Estiramiento de antebrazos y muñecas","",'30 segundos '+R]]},
clean:{n:"cargada/front squat/thruster",k:/clean|cargada|front squat|thruster|rack/i,
mov:[["Front Rack Wrist Rocks",1,"10"],["Estiramiento Front Rack con PVC",2,"20 segundos"],["Shin Box Switches",2,"8 alternados"],["Hip CARs de pie",2,"5 por lado"],["Wall Slide Escapular",2,"8"]],
fort:[["Front Rack Hold con barra vacía",3,"20 segundos"],["Goblet Squat con pausa",3,"6"],["Dead Bug",3,"6 por lado"],["Prone Y Raises",2,"10"]],
esp:[["Muscle Clean con barra vacía",2,"5"],["Deadlift + Shrug",2,"5"],["Clean Pull ligero",2,"4"],["Tall Clean",2,"5"],["Front Squat con pausa",2,"4"],["Clean Deadlift ligero",2,"4"]],
est:[["Estiramiento de tríceps y hombro para Front Rack","",'30 segundos '+R],["Estiramiento de cuádriceps","",'30 segundos '+R],["Estiramiento de antebrazo flexor","",'30 segundos '+R]]},
press:{n:"press/jerk/HSPU",k:/jerk|press|handstand|hspu|wall walk|envi[oó]n|dip-drive/i,
mov:[["Band Shoulder Press",2,"10"],["Rotación torácica half kneeling",2,"6 por lado"],["Wall Slide Escapular",2,"8"],["Dislocaciones de hombro con PVC",2,"10"],["Cat-Camel",2,"10"]],
fort:[["Scapular Push-up",3,"10"],["Plank Shoulder Taps",3,"16"],["Prone Y Raises",2,"10"],["Pike Hold",3,"20 segundos"]],
esp:[["Dip-Drive con barra vacía",2,"5"],["Jump & Land (salto y caída)",2,"5"],["Push Press ligero",2,"5"],["Strict Press con pausa",2,"5"],["Kick-up a pared (pino)",2,"3"]],
est:[["Estiramiento de pectoral en pared","",'30 segundos '+R],["Estiramiento de tríceps","",'30 segundos '+R],["Estiramiento de dorsales","",'30 segundos '+R]]},
squat:{n:"sentadilla/piernas",k:/squat|sentadilla|lunge|zancada|wall ?ball|box ?jump|cajón|pistol|step/i,
mov:[["Ankle Rocks con apoyo",1,"10 por lado"],["90/90 Flow",2,"4 por lado"],["Cossack Squat",2,"6 por lado"],["Frog Stretch",2,"10"],["Sumo Stance Good Morning",2,"8"],["Tempo Deep Squat",2,"5"]],
fort:[["Goblet Squat con pausa",3,"6"],["Isométrico sentadilla rango medio",2,"20 segundos"],["Reverse Lunge Suitcase",2,"6 por lado"],["Glute Bridge",3,"10"],["Abducción de cadera con banda",2,"15 por lado"]],
esp:[["Squat Jump bajo",2,"5"],["Box Jump bajo (bajada caminando)",2,"3"],["Air Squat tempo 3-1",2,"8"],["Lunge caminando",2,"6 por lado"]],
est:[["Estiramiento de cuádriceps","",'30 segundos '+R],["Estiramiento de aductores","",'30 segundos '+R],["Estiramiento de gemelos","",'30 segundos '+R],["Estiramiento de glúteos","",'30 segundos '+R]]},
hinge:{n:"cadena posterior/deadlift",k:/dead ?lift|peso muerto|swing|kettlebell|\bkb\b|sdhp|ghd|good ?morning|\brow(s|ing)?\b/i,
mov:[["Good Morning con banda",2,"10"],["Hip CARs tumbado",2,"5 por lado"],["Hamstring Walkout",2,"5"],["Quadruped Rock Back",2,"8"],["Jefferson Curl sin carga",2,"5"]],
fort:[["Peso muerto rumano a una pierna",3,"6 por lado"],["Glute Bridge March",3,"8 por lado"],["Extensión de espalda/Superman",3,"10"],["Bird Dog con pausa",3,"6 por lado"],["Dead Bug",3,"6 por lado"]],
esp:[["Deadlift con barra vacía",2,"5"],["KB Swing ligero",2,"8"],["Deadlift ligero tempo",2,"4"],["Hip Hinge con PVC",2,"8"]],
est:[["Estiramiento activo de isquiotibiales","",'30 segundos '+R],["Estiramiento de glúteos","",'30 segundos '+R],["Estiramiento lumbar (rodillas al pecho)","",'30 segundos'],["Estiramiento de flexores de cadera","",'30 segundos '+R]]},
pull:{n:"tracción/gimnásticos",k:/pull-?up|dominada|muscle|c2b|chest to bar|toes|t2b|ring|anilla|rope|soga|kip|bar muscle/i,
mov:[["Dead Hang","",'30 segundos'],["Kip Swings",2,"10"],["Scapular Pull-ups",2,"8"],["Open Book",2,"8 por lado"],["Muñecas: círculos y extensión",2,"10 por lado"]],
fort:[["Hollow Hold",3,"20 segundos"],["Arch Hold",3,"20 segundos"],["Ring Rows",3,"8"],["Scapular Retraction con banda",3,"12"],["Support Hold en anillas",3,"15 segundos"]],
esp:[["Kip swings controlados",2,"6"],["Pull-up estricto sub-máximo",2,"3"],["False Grip Hang",2,"15 segundos"],["Toes to bar parcial",2,"5"],["Ring Dip negativo",2,"3"]],
est:[["Estiramiento de dorsales","",'30 segundos '+R],["Estiramiento de bíceps y antebrazo en pared","",'30 segundos '+R],["Estiramiento de pectoral en pared","",'30 segundos '+R]]},
cardio:{n:"cardio/monostructural",k:/\brun(s|ning)?\b|correr|carrera|\brow(s|ing)?\b|remo|bike|bici|jump rope|double under|dubs|burpee|ski|assault|cal\b/i,
mov:[["Ankle Rocks",2,"10 por lado"],["Skipping alto",1,"20 metros"],["Leg Swings",2,"10 por lado"],["Inchworm",2,"6"],["Hip CARs de pie",2,"5 por lado"]],
fort:[["Elevación de talones",3,"15"],["Glute Bridge",3,"12"],["Plancha lateral",2,"20 segundos por lado"],["Dead Bug",3,"6 por lado"]],
esp:[["Trote progresivo",2,"100 metros"],["Strides (progresivos)",2,"50 metros"],["Remo suave progresivo",1,"2 minutos"],["Comba a ritmo suave",2,"30 segundos"]],
est:[["Estiramiento de gemelos","",'30 segundos '+R],["Estiramiento de flexores de cadera","",'30 segundos '+R],["Estiramiento de cuádriceps","",'30 segundos '+R]]},
push:{n:"empuje/flexiones",k:/push-?up|flexi[oó]n|bench|press de banca|dips?|fondos/i,
mov:[["Wall Slide Escapular",2,"8"],["Rotación torácica en cuadrupedia",2,"8 por lado"],["Inchworm con flexión",2,"5"],["Cat-Camel",2,"10"]],
fort:[["Scapular Push-up",3,"10"],["Plank Shoulder Taps",3,"16"],["Plancha",3,"30 segundos"],["Prone Y Raises",2,"10"]],
esp:[["Push-up lento (tempo 3-1)",2,"5"],["Ring Support Hold",2,"15 segundos"],["Press ligero en banca",2,"6"]],
est:[["Estiramiento de pectoral en pared","",'30 segundos '+R],["Estiramiento de tríceps","",'30 segundos '+R],["Estiramiento de antebrazo","",'30 segundos '+R]]},
core:{n:"core/abdominales",k:/sit-?up|abmat|abdominal|v-?up|core|hollow|l-?sit|plank|plancha/i,
mov:[["Cat-Camel",2,"10"],["Open Book",2,"8 por lado"],["Hip CARs de pie",2,"5 por lado"]],
fort:[["Dead Bug",3,"6 por lado"],["Plancha lateral",3,"20 segundos por lado"],["Hollow Rock corto",3,"8"],["Pallof Press con banda",2,"8 por lado"]],
esp:[["Hollow Hold",2,"20 segundos"],["AbMat Sit-up controlado",2,"8"]],
est:[["Cobra","",'30 segundos'],["Side Bend Stretch","",'30 segundos '+R],["Supine Spinal Twist","",'30 segundos '+R]]}};
P.rope={n:"rope climb",tech:true,k:/rope|soga|trepa/i,
mov:[["Wall Slide Escapular",2,"8"],["Dead Hang","",'30 segundos'],["Hip CARs de pie",2,"5 por lado"],["Estiramiento de antebrazos y muñecas",2,"10 por lado"],["Rotación de tobillo y dorsiflexión",2,"10 por lado"],["Open Book",2,"8 por lado"]],
fort:[["Hanging Knee Raise (de anillas o soga)",3,"8"],["Scapular Pull-ups",3,"8"],["Hollow Hold",3,"20 segundos"],["Ring Rows",3,"8"],["Hanging L-sit tuck",3,"10 segundos"]],
esp:[["Rope: lying to standing (tumbado a parado)",2,"5"],["Rope: seated box footwork (foot-lock sentado en caja)",2,"5 por lado"],["Rope: hang + foot-lock (J-hook)",2,"3"],["Rope: foot-lock + 1 pull",2,"3"],["Rope: jump & hang + turnover",2,"3"],["Rope: descenso controlado con J-hook",2,"2"]],
est:[["Estiramiento de dorsales","",'30 segundos '+R],["Estiramiento de bíceps y antebrazo en pared","",'30 segundos '+R],["Estiramiento de gemelos y tibial anterior","",'30 segundos '+R]]};
P.pull.k=/pull-?up|dominada|muscle|c2b|chest to bar|toes|t2b|anilla|kip|bar muscle/i;
P.snatch.tech=P.clean.tech=P.press.tech=true;

GEN.act=[["Pass-through con PVC (frontal y lateral)",1,"10",1],["Band frontal y lateral",1,"10",1],["Caminata lateral con banda",1,"10 por lado",1],["Lunges alternos",1,"10 por lado",1],["Patadas atrás (glute kicks)",1,"12 por lado",1],["Band Pull Apart",1,"12"],["Sentadilla con peso corporal",1,"10"],["Puente de glúteo con banda",1,"12"],["Good Morning con banda",1,"10"],["Skipping alto",1,"20 metros"]];
export const CNT={act:3,mov:4,fort:2,core:2,esp:3,est:5};
export const GSEC=[['act','Activación general'],['mov','Movilidad'],['fort','Fortalecimiento'],['core','Core'],['esp','Activación específica'],['est','Estiramiento']];

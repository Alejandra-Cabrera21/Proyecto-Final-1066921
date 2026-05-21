// ============================================================
// Script de inicialización - Bitácora Astronómica
// ============================================================

db = db.getSiblingDB("astronomia_db");

db.createUser({
  user: "app_user",
  pwd: "AppSecret2026!",
  roles: [{ role: "readWrite", db: "astronomia_db" }]
});

db.observaciones.insertMany([
  {
    objeto: "Júpiter",
    tipo: "planeta",
    constelacion: "Tauro",
    ra: "05h 34m",
    dec: "+22° 01'",
    magnitud: -2.9,
    instrumento: "Telescopio Celestron NexStar 8SE",
    aumento: "120x",
    condiciones_cielo: "excelente",
    seeing: 5,
    transparencia: 5,
    ubicacion: "Volcán Acatenango, Guatemala",
    altitud_m: 3976,
    notas: "Se pudieron distinguir claramente las 4 lunas galileanas: Ío, Europa, Ganimedes y Calisto. Las bandas ecuatoriales muy nítidas. La Gran Mancha Roja visible en el limbo oeste.",
    fecha_observacion: new Date("2026-01-15T22:30:00Z"),
    fecha_registro: new Date()
  },
  {
    objeto: "M42 - Nebulosa de Orión",
    tipo: "nebulosa",
    constelacion: "Orión",
    ra: "05h 35m",
    dec: "-05° 27'",
    magnitud: 4.0,
    instrumento: "Telescopio Dobsoniano 10\"",
    aumento: "40x",
    condiciones_cielo: "bueno",
    seeing: 4,
    transparencia: 4,
    ubicacion: "Lago Atitlán, Sololá",
    altitud_m: 1562,
    notas: "El Trapecio perfectamente resuelto en 4 estrellas. Las nubes de gas y polvo visibles sin filtro. Con filtro UHC la estructura de la nebulosa se vuelve dramática. Una de las mejores sesiones.",
    fecha_observacion: new Date("2025-12-20T21:00:00Z"),
    fecha_registro: new Date()
  },
  {
    objeto: "Luna - Cráter Tycho",
    tipo: "luna",
    constelacion: null,
    ra: null,
    dec: null,
    magnitud: -12.6,
    instrumento: "Telescopio Celestron NexStar 8SE",
    aumento: "200x",
    condiciones_cielo: "excelente",
    seeing: 5,
    transparencia: 3,
    ubicacion: "Azotea urbana, Ciudad de Guatemala",
    altitud_m: 1500,
    notas: "Luna en cuarto creciente. El cráter Tycho con sus rayos brillantes es espectacular. El terminador proyecta sombras largas que revelan la topografía lunar. Crateres Clavius y Maginus impresionantes.",
    fecha_observacion: new Date("2026-02-10T20:00:00Z"),
    fecha_registro: new Date()
  },
  {
    objeto: "Saturno",
    tipo: "planeta",
    constelacion: "Acuario",
    ra: "22h 10m",
    dec: "-12° 48'",
    magnitud: 0.8,
    instrumento: "Telescopio Refractor 80mm APO",
    aumento: "150x",
    condiciones_cielo: "bueno",
    seeing: 4,
    transparencia: 4,
    ubicacion: "Finca El Baúl, Chimaltenango",
    altitud_m: 1800,
    notas: "Los anillos inclinados 27° — uno de los mejores ángulos posibles. División de Cassini claramente visible. Luna Titán distinguible como un pequeño punto anaranjado. La sombra de Saturno sobre los anillos perfectamente nítida.",
    fecha_observacion: new Date("2025-10-05T23:15:00Z"),
    fecha_registro: new Date()
  },
  {
    objeto: "M13 - Cúmulo de Hércules",
    tipo: "cumulo_globular",
    constelacion: "Hércules",
    ra: "16h 41m",
    dec: "+36° 28'",
    magnitud: 5.8,
    instrumento: "Telescopio Dobsoniano 10\"",
    aumento: "200x",
    condiciones_cielo: "excelente",
    seeing: 5,
    transparencia: 5,
    ubicacion: "Volcán Tajumulco, San Marcos",
    altitud_m: 4220,
    notas: "A 200x se resuelven individualmente las estrellas del borde. El núcleo denso y brillante con miles de estrellas empaquetadas. La oscuridad absoluta a 4220m sobre el nivel del mar hace que hasta el ojo desnudo lo percibe.",
    fecha_observacion: new Date("2025-07-22T00:30:00Z"),
    fecha_registro: new Date()
  }
]);

print("✅ Base de datos astronomia_db inicializada");
print("✅ Usuario app_user creado");
print("✅ Colección 'observaciones' cargada con datos de ejemplo");

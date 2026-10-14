import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Configuración de Estratos
  const stratums = [
    { stratum: 1, stratum_name: 'Jefatura / Operativo', sic_weight: 0.45, sac_weight: 0.55, population_mean: 58.0, population_std_dev: 8.0 },
    { stratum: 2, stratum_name: 'Gerencia / Táctico', sic_weight: 0.50, sac_weight: 0.50, population_mean: 62.0, population_std_dev: 8.5 },
    { stratum: 3, stratum_name: 'C-Level / Director', sic_weight: 0.55, sac_weight: 0.45, population_mean: 65.0, population_std_dev: 9.0 },
  ];

  for (const s of stratums) {
    await prisma.stratumConfig.upsert({
      where: { stratum: s.stratum },
      update: s,
      create: s,
    });
  }

  // 2. Catálogo Maestro de Competencias
  const competencies = [
    {
      id: 'C1',
      name: 'Juicio Crítico y Ambigüedad',
      category: 'Cognitivo',
      pillar: 'Decisión y Estrategia',
      description: 'Capacidad para procesar información incompleta y tomar decisiones asertivas sin parálisis por análisis.',
      business_impact: 'Aceleras los tiempos de salida al mercado al tomar decisiones técnicas correctas en entornos de datos incompletos.',
      career_impact: 'Eres percibido por la Alta Dirección como un "solucionador" confiable durante las crisis operativas.',
      is_core_eight: true,
    },
    {
      id: 'C2',
      name: 'Agilidad Operativa (Stagility)',
      category: 'Ejecución',
      pillar: 'Ejecución y Sistemas',
      description: 'Habilidad para traducir la estrategia en sistemas escalables y pivotar recursos rápidamente.',
      business_impact: 'Mantienes la estabilidad de los procesos, pero ante cambios abruptos, tu área tarda ligeramente más en pivotar estructuras rígidas.',
      career_impact: 'Garantizas consistencia, pero podrías quedar fuera de la vanguardia si te aferras excesivamente a los planes iniciales.',
      is_core_eight: true,
    },
    {
      id: 'C3',
      name: 'Mentoring Directivo',
      category: 'Personas',
      pillar: 'Empoderamiento',
      description: 'Capacidad para desarrollar talento clave y transferir accountability a los mandos medios.',
      business_impact: 'Logras transferir conocimiento técnico, pero tiendes a retener las decisiones críticas en lugar de empoderar la autonomía del equipo.',
      career_impact: 'Corres riesgo de volverte indispensable operativamente, lo que paradójicamente frena tu ascenso al no tener sucesores listos.',
      is_core_eight: true,
    },
    {
      id: 'C4',
      name: 'Pensamiento Sistémico',
      category: 'Estratégico',
      pillar: 'Ejecución y Sistemas',
      description: 'Visión panorámica para entender cómo una decisión local impacta en la cadena de valor global.',
      business_impact: 'Excelente capacidad para prever cómo un cambio en un proceso afecta a otras áreas, mitigando retrabajos funcionales.',
      career_impact: 'Tu visión macro te posiciona naturalmente como un estratega capaz de dirigir unidades de negocio complejas.',
      is_core_eight: true,
    },
    {
      id: 'C5',
      name: 'Regulación bajo Presión',
      category: 'Resiliencia',
      pillar: 'Empoderamiento',
      description: 'Estabilidad neuroemocional para mantener la claridad y contener al equipo en momentos de crisis.',
      business_impact: 'Bajo niveles extremos de estrés operativo, tu tensión personal puede traspasarse al equipo generando micro-parálisis funcionales.',
      career_impact: 'Para consolidar roles C-Level, requieres blindar tu reactividad y actuar como ancla de calma cuando el entorno se desestabiliza.',
      is_core_eight: true,
    },
    {
      id: 'C6',
      name: 'Cognición Social (Lectura del Entorno)',
      category: 'Personas',
      pillar: 'Política e Influencia',
      description: 'Habilidad para decodificar agendas ocultas, empatizar con stakeholders y leer el clima político.',
      business_impact: 'Proyectos técnicos clave sufren meses de retraso debido al "boicot pasivo" de áreas satélites que resienten imposiciones sin validación política.',
      career_impact: 'Sin capital político ni lectura de alianzas, la organización te encapsulará como un "experto técnico", frenando tu llegada a la dirección general.',
      is_core_eight: true,
    },
    {
      id: 'C7',
      name: 'Influencia Relacional',
      category: 'Personas',
      pillar: 'Política e Influencia',
      description: 'Capacidad para persuadir, negociar y destrabar dependencias sin recurrir a la autoridad jerárquica formal.',
      business_impact: 'Inviertes excesiva energía tratando de convencer con lógica pura, ignorando que ciertas dependencias exigen persuasión emocional y validación relacional.',
      career_impact: 'El desgaste de "forzar" las cosas drena tu energía. Necesitas desarrollar un repertorio de influencia indirecta para no erosionar tu autoridad formal.',
      is_core_eight: true,
    },
    {
      id: 'C8',
      name: 'Agilidad de Aprendizaje',
      category: 'Cognitivo',
      pillar: 'Decisión y Estrategia',
      description: 'Velocidad para desaprender prácticas obsoletas y asimilar nuevos marcos conceptuales o tecnologías.',
      business_impact: 'Adoptas nuevas herramientas eficientemente, aunque prefieres validar la data a fondo antes de arriesgar la operación al cambio.',
      career_impact: 'Eres adaptable, pero para destacar como agente de transformación corporativa, debes tolerar cometer errores "tempranos" para acelerar el aprendizaje.',
      is_core_eight: true,
    },
  ];

  for (const c of competencies) {
    await prisma.competencyCatalog.upsert({
      where: { id: c.id },
      update: c,
      create: c,
    });
  }

  console.log('Seed ejecutado con éxito: Estratos y Catálogo Maestro cargados en Railway.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

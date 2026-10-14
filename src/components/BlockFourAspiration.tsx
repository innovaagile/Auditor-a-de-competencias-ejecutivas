import React, { useState } from 'react';
import { saveAnswerTelemetry } from '@/lib/assessmentClient';

const MOCK_COMPETENCIES = [
  { id: 'C1', name: 'Juicio Crítico y Toma de Decisiones en Incertidumbre', category: 'Decisión y Estrategia', definition: 'Capacidad analítica para deconstruir escenarios complejos y decidir con datos incompletos.' },
  { id: 'C2', name: 'Agilidad Adaptativa y Operativa (Stagility)', category: 'Ejecución y Sistemas', definition: 'Traducir estrategia en ejecución escalable y pivotar ante cambios sin quebrar la moral operativa.' },
  { id: 'C3', name: 'Mentoring Descendente y Framing Directivo', category: 'Empoderamiento', definition: 'Formar líderes tácticos y delegar accountability real para asegurar la sucesión.' },
  { id: 'C4', name: 'Pensamiento Sistémico y Prospectiva Estratégica', category: 'Ejecución y Sistemas', definition: 'Comprender cómo una decisión táctica local afecta toda la cadena de valor.' },
  { id: 'C5', name: 'Estabilidad Decisoria bajo Presión y Resiliencia', category: 'Empoderamiento', definition: 'Mantener la claridad analítica y no transferir ansiedad al equipo durante las crisis.' },
  { id: 'C6', name: 'Cognición Social y Teoría de la Mente (ToM)', category: 'Política e Influencia', definition: 'Decodificar agendas políticas, leer a los stakeholders y destrabar resistencias culturales.' },
  { id: 'C7', name: 'Influencia Relacional y Negociación Transversal', category: 'Política e Influencia', definition: 'Persuadir a otras gerencias y lograr compromisos sin poseer autoridad jerárquica sobre ellos.' },
  { id: 'C8', name: 'Agilidad de Aprendizaje y Curiosidad Estratégica', category: 'Decisión y Estrategia', definition: 'Desaprender modelos obsoletos e integrar rápidamente nuevas tecnologías o metodologías.' },
  { id: 'C9', name: 'Planificación y Gestión del Tiempo', category: 'Operativa (Genérica)', definition: 'Organizar agendas, cumplir plazos y estructurar reuniones eficientes.' },
  { id: 'C10', name: 'Manejo de reuniones para ganar tiempo', category: 'Operativa (Genérica)', definition: 'Optimizar agendas y estructurar reuniones eficientes para maximizar la productividad del equipo.' },
  { id: 'C11', name: 'Foco en Métricas y Rendición de Cuentas', category: 'Operativa (Genérica)', definition: 'Monitorear KPIs semanales y reportar desviaciones financieras a la gerencia.' },
  { id: 'C12', name: 'Asignación Óptima de Recursos', category: 'Operativa (Genérica)', definition: 'Distribuir el presupuesto y horas hombre de forma eficiente para no generar sobrecostos.' },
  { id: 'C13', name: 'Gestión Constructiva del Conflicto', category: 'Interpersonal (Genérica)', definition: 'Mediar en discusiones tácticas dentro del equipo promoviendo un clima laboral armónico.' },
  { id: 'C14', name: 'Liderazgo Transformacional y Visión Inspiradora', category: 'Liderazgo (Genérica)', definition: 'Motivar a los colaboradores apelando a un propósito superior y valores compartidos.' },
  { id: 'C15', name: 'Delegación y Autonomía de Equipos', category: 'Liderazgo (Genérica)', definition: 'Distribuir tareas operativas garantizando que la carga de trabajo sea equitativa.' },
  { id: 'C16', name: 'Innovación y Solución Creativa', category: 'Estrategia (Genérica)', definition: 'Fomentar el pensamiento lateral en el equipo para resolver problemas técnicos del día a día.' }
];

export const BlockFourAspiration: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleToggle = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) return prev.filter(item => item !== id);
      if (prev.length < 4) return [...prev, id];
      return prev;
    });
  };

  const handleFinalize = async () => {
    if (selectedIds.length !== 4) return;
    sessionStorage.setItem('mes_selected_aspirations', JSON.stringify(selectedIds));
    setIsProcessing(true);
    
    const assessmentId = sessionStorage.getItem('mes_assessment_id');
    await saveAnswerTelemetry({ blockId: 4, questionId: 'STRATEGIC_ASPIRATION', selectedOption: selectedIds, latencyMs: 0 });

    if (assessmentId) {
      try {
        const response = await fetch('/api/assessment/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assessmentId })
        });
        const data = await response.json();
        if (data.success) {
          sessionStorage.setItem('mes_calculated_report', JSON.stringify(data.payload));
        }
      } catch (error) {}
    }

    setTimeout(() => onNavigate('report'), 2500);
  };

  if (isProcessing) {
    return (
      <div className="w-full bg-white border border-[#0F172A]/10 rounded-2xl p-12 shadow-2xl text-center">
        <div className="relative w-20 h-20 mx-auto mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-[#A9D42C]/20 animate-ping"></div>
          <div className="w-16 h-16 rounded-full border-4 border-[#0F172A] border-t-[#A9D42C] animate-spin"></div>
        </div>
        <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Generando tu Diagnóstico M.E.S.</h2>
        <p className="text-sm text-slate-500 mb-8">Cruzando métricas con el Motor TIRT y estandarizando baremos...</p>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div className="bg-[#A9D42C] h-full w-full rounded-full animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <header className="bg-[#0F172A] px-8 py-6 text-white flex justify-between items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#A9D42C]">Bloque 4 · Foco Estratégico</span>
          <h1 className="text-xl font-bold mt-1">Vector de Aspiración Directiva</h1>
        </div>
        <div className={`px-4 py-2 rounded-lg text-sm font-bold border ${selectedIds.length === 4 ? 'bg-[#A9D42C] text-[#0F172A] border-[#A9D42C]' : 'bg-white/10 text-white border-white/10'}`}>
          Seleccionadas: {selectedIds.length} de 4
        </div>
      </header>
      
      <div className="p-8 space-y-6">
        <p className="text-sm text-slate-600">Pasa el mouse por las 16 competencias y escoge estrictamente las 4 que crees que son más importantes de desarrollar por ti en el próximo ciclo.</p>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {MOCK_COMPETENCIES.map(comp => {
            const isSelected = selectedIds.includes(comp.id);
            const isLocked = !isSelected && selectedIds.length === 4;
            return (
              <div 
                key={comp.id} onClick={() => !isLocked && handleToggle(comp.id)}
                className={`group relative p-4 rounded-xl border flex flex-col justify-between min-h-[100px] transition-all ${isSelected ? 'border-[#A9D42C] bg-[#A9D42C]/10 ring-2 ring-[#A9D42C] cursor-pointer' : isLocked ? 'border-slate-200 bg-slate-50 opacity-40 cursor-not-allowed' : 'border-slate-200 hover:border-[#0F172A]/40 cursor-pointer'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold bg-slate-100 px-1.5 rounded">{comp.id}</span>
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${isSelected ? 'bg-[#A9D42C] text-[#0F172A]' : 'border border-slate-300'}`}>{isSelected ? '✓' : ''}</span>
                </div>
                <p className={`text-xs font-semibold leading-snug ${isSelected ? 'text-[#0F172A]' : 'text-slate-700'}`}>{comp.name}</p>
                
                {/* Tooltip Dinámico */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-[#0F172A] text-white text-[10px] rounded-lg opacity-0 invisible group-hover:visible group-hover:opacity-100 transition-all z-50 pointer-events-none shadow-lg">
                  <span className="font-bold text-[#A9D42C] block mb-1">{comp.name}</span>
                  {comp.definition}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#0F172A]"></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button 
            onClick={handleFinalize} disabled={selectedIds.length !== 4}
            className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all ${selectedIds.length === 4 ? 'bg-[#0F172A] text-white hover:bg-slate-800' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
          >
            Finalizar y Calcular Diagnóstico →
          </button>
        </div>
      </div>
    </div>
  );
};
export default BlockFourAspiration;

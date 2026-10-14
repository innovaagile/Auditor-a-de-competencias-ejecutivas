import React from 'react';

export const WelcomeScreen: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="max-w-md w-full mx-auto bg-white rounded-[2rem] shadow-xl overflow-hidden text-center p-10 border border-slate-200">
      <div className="text-5xl mb-4">🚀</div>
      <h1 className="text-3xl font-black text-[#0F172A] mb-2 tracking-tight">¡Bienvenido!</h1>
      <p className="text-slate-500 mb-8 font-medium">Tu diagnóstico de fricción operativa está listo.</p>
      
      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-inner">
        <span className="bg-[#A9D42C]/20 text-[#5a7510] text-[10px] font-extrabold px-3 py-1 rounded uppercase tracking-widest">
          ✓ Auditoría v6.1
        </span>
        <h2 className="text-lg font-bold text-[#0F172A] mt-5 mb-2">Comienza el Proceso</h2>
        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
          En los próximos 10 minutos identificaremos los puntos ciegos que están frenando tu ejecución y toma de decisiones.
        </p>
        <button 
          onClick={() => onNavigate('step0')} 
          className="w-full bg-[#0F172A] text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          🎯 COMENZAR MI DIAGNÓSTICO
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;

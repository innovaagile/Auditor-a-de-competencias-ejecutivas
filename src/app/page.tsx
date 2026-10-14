"use client";
import React, { useState, useEffect } from 'react';
import WelcomeScreen from '@/components/WelcomeScreen';
import StepZeroAssessment from '@/components/StepZeroAssessment';
import BlockOneTriad from '@/components/BlockOneTriad';
import BlockTwoNeuroLikert from '@/components/BlockTwoNeuroLikert';
import BlockThreeSJT from '@/components/BlockThreeSJT';
import BlockFourAspiration from '@/components/BlockFourAspiration';
import ExecutiveReportView from '@/components/ExecutiveReportView';

export default function Page() {
  const [activeView, setActiveView] = useState('gatekeeper');
  const [email, setEmail] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [useCodeOnly, setUseCodeOnly] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const handleVerifyAccess = async (payload: {
    email?: string;
    accessCode?: string;
    token?: string;
    codeOnly?: string;
  }) => {
    setVerifying(true);
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/auth/verify-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'No se pudo validar tu licencia de acceso.');
        return;
      }

      if (data.mode === 'VIEW_REPORT_ONLY') {
        sessionStorage.setItem('mes_calculated_report', JSON.stringify(data.calculated_payload));
        sessionStorage.setItem('mes_client_data', JSON.stringify(data.license));
        if (data.calculated_payload?.operativeCompetencyNames) {
          sessionStorage.setItem(
            'mes_selected_aspirations',
            JSON.stringify(data.calculated_payload.operativeCompetencyNames)
          );
        }
        setStatusNotice('Licencia utilizada: Cargando tu Reporte Ejecutivo oficial.');
        setActiveView('report');
        return;
      }

      if (data.mode === 'START_ASSESSMENT') {
        sessionStorage.setItem('mes_authorized_license', JSON.stringify(data.license));
        setActiveView('step0');
      }
    } catch {
      setErrorMsg('Error de conexión verificando tu acceso. Intenta nuevamente.');
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tokenParam = params.get('token');
      if (tokenParam && tokenParam.trim() !== '') {
        handleVerifyAccess({ token: tokenParam.trim() });
      }
    }
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (useCodeOnly) {
      handleVerifyAccess({ codeOnly: inviteCode });
    } else {
      handleVerifyAccess({ email, accessCode });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-start pt-12 pb-16 px-4 sm:px-6 print:p-0 print:bg-white">
      {/* Píldora del Logo fijada rígidamente (oculta en impresión) */}
      <div className="z-20 bg-white px-8 py-3 rounded-t-3xl shadow-sm border border-b-0 border-slate-200 translate-y-1 flex items-center justify-center print:hidden">
        <img 
          src="/assets/branding/logo.png" 
          alt="InnovaAgile" 
          className="h-10 w-auto object-contain"
        />
      </div>

      {/* Aviso de redirección a Reporte Ejecutivo */}
      {statusNotice && activeView !== 'report' && (
        <div className="z-30 mb-4 max-w-md w-full bg-blue-50 border border-blue-200 text-blue-900 px-4 py-3 rounded-xl text-xs font-bold text-center shadow-sm">
          {statusNotice}
        </div>
      )}
      
      {/* Contenedor de Vistas: los hijos NO deben tener min-h-screen */}
      <div className="z-10 w-full flex justify-center">
        {activeView === 'gatekeeper' && (
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <header className="bg-[#0F172A] px-8 py-6 text-white">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#A9D42C]"></span>
                <span className="text-[11px] font-extrabold tracking-widest uppercase text-[#A9D42C]">
                  InnovaAgile · Acceso Exclusivo Auditoría M.E.S.
                </span>
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                Validación de Licencia Ejecutiva
              </h1>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Ingresa tu correo corporativo autorizado y tu clave de acceso para iniciar tu diagnóstico o consultar tu reporte oficial.
              </p>
            </header>

            <form onSubmit={handleFormSubmit} className="p-8 space-y-5">
              {/* Toggle para Código de Invitación de 1 Uso (LinkedIn / VIP) */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setUseCodeOnly(prev => !prev);
                    setErrorMsg(null);
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    useCodeOnly
                      ? 'bg-slate-900 text-[#A9D42C] border-slate-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>🎟 ¿Tienes un código de invitación directa?</span>
                </button>
              </div>

              {errorMsg && (
                <div className="bg-red-50 border-l-4 border-red-500 p-3.5 rounded-r-lg text-xs font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              {useCodeOnly ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                      Código de Invitación (1 Uso) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={inviteCode}
                      onChange={e => setInviteCode(e.target.value)}
                      placeholder="Ej: VIP-4829"
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm font-mono font-bold uppercase text-slate-900 placeholder-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Ingresa tu código único de cortesía. En el siguiente paso podrás registrar tus datos corporativos.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                      Correo Corporativo Autorizado <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="ejecutivo@empresa.com"
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                      Clave de Acceso <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      value={accessCode}
                      onChange={e => setAccessCode(e.target.value)}
                      placeholder="••••••••••"
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={verifying}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-sm uppercase tracking-wider bg-[#A9D42C] text-[#0F172A] hover:bg-[#98bf26] shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                {verifying ? 'Verificando Licencia...' : 'Acceder a la Auditoría →'}
              </button>

              <p className="text-[11px] text-center text-slate-400 leading-snug">
                Licencia de uso único. Si ya completaste la evaluación, accederás directamente a tu Reporte Ejecutivo.
              </p>
            </form>
          </div>
        )}
        {activeView === 'welcome' && <WelcomeScreen onNavigate={setActiveView} />}
        {activeView === 'step0' && <StepZeroAssessment onNavigate={setActiveView} />}
        {activeView === 'block1' && <BlockOneTriad onNavigate={setActiveView} />}
        {activeView === 'block2' && <BlockTwoNeuroLikert onNavigate={setActiveView} />}
        {activeView === 'block3' && <BlockThreeSJT onNavigate={setActiveView} />}
        {activeView === 'block4' && <BlockFourAspiration onNavigate={setActiveView} />}
        {activeView === 'report' && <ExecutiveReportView onNavigate={setActiveView} />}
      </div>
    </div>
  );
}

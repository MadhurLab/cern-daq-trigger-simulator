import React, { useState, useEffect } from 'react';

export default function App() {
  const [metrics, setMetrics] = useState({ processed: 0, retained: 0, reduction_factor: 1.0, current_threshold: 75.0 });
  const [inputThreshold, setInputThreshold] = useState(75);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [lastProcessed, setLastProcessed] = useState(0);

  useEffect(() => {
    const fetchInterval = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:8085/api/telemetry');
        const data = await res.json();
        setMetrics(data);

        const delta = data.processed - lastProcessed;
        setLastProcessed(data.processed);
        
        if (delta > 0) {
          // Store historical tracking values scaled for visual display
          setSpeedHistory((prev) => [...prev.slice(-20), delta * 5]);
        }
      } catch (err) {}
    }, 200);

    return () => clearInterval(fetchInterval);
  }, [lastProcessed]);

  const handleThresholdUpdate = async (e) => {
    e.preventDefault();
    try {
      await fetch('http://localhost:8085/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threshold: parseFloat(inputThreshold) })
      });
    } catch (err) {
      console.error("Link mutation failure:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0d26] text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans w-screen">
      
      {/* ==========================================================
          GLOSSY LIVE ANIMATED BACKGROUND ECOSYSTEM
         ========================================================== */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Animated Sapphire Orb */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/15 blur-[120px] animate-[pulse_8s_infinite_alternate]" />
        
        {/* Animated Cyber Purple Orb */}
        <div className="absolute bottom-[-10%] right-[-5%] w-[700px] h-[700px] rounded-full bg-purple-600/15 blur-[140px] animate-[pulse_10s_infinite_alternate_reverse]" />
        
        {/* Floating Magenta High-Glow Core Nodes */}
        <div className="absolute top-[40%] right-[20%] w-[350px] h-[350px] rounded-full bg-magenta-500/10 bg-[#ff007f]/10 blur-[100px] animate-bounce [animation-duration:15s]" />
        <div className="absolute bottom-[20%] left-[15%] w-[250px] h-[250px] rounded-full bg-[#ff007f]/5 blur-[80px] animate-pulse [animation-duration:6s]" />
      </div>

      {/* ==========================================================
          MAIN GLASS CONTROL DECK DEPLOYMENT (HIGH-GLOSS CARD)
         ========================================================== */}
      <div className="w-full max-w-4xl bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] relative z-10">
        
        {/* Top Highlight Specular Edge */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-400/40 to-transparent pointer-events-none" />

        <header className="border-b border-white/10 pb-5 mb-6 flex justify-between items-center">
          <div>
            <span className="text-[10px] tracking-[0.3em] font-mono text-[#ff007f] font-black uppercase drop-shadow-[0_0_10px_rgba(255,0,127,0.5)]">
              Core Trigger Network Panel
            </span>
            <h1 className="text-3xl font-black text-white mt-1 tracking-tight bg-gradient-to-r from-white via-blue-200 to-purple-300 bg-clip-text text-transparent">
              CERN DAQ Interactive Control Room
            </h1>
          </div>
          <div className="flex items-center space-x-2 bg-purple-500/15 border border-purple-400/30 px-3 py-1 rounded-full backdrop-blur-md shadow-sm">
            <span className="w-2 h-2 bg-[#ff007f] rounded-full animate-ping absolute" />
            <span className="w-2 h-2 bg-[#ff007f] rounded-full shadow-[0_0_8px_#ff007f]" />
            <span className="text-xs font-mono text-purple-200 uppercase tracking-widest font-bold">
              Active Stream
            </span>
          </div>
        </header>

        {/* Runtime Calibration Configuration Card (Matte Blue-Purple) */}
        <div className="bg-gradient-to-br from-[#121636]/60 to-[#1e1a4a]/40 border border-white/5 rounded-xl p-5 mb-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center shadow-inner">
          <div className="md:col-span-7">
            <h3 className="text-sm font-bold text-purple-300 font-mono flex items-center gap-2">
              <span className="text-[#ff007f]">●</span> [🎛️ RUNTIME CALIBRATION INFRASTRUCTURE]
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Mutate the Transverse Momentum ($p_T$) filter boundary. Lower bounds allow deep capture logs; higher values limit data retention to high-energy vectors.
            </p>
          </div>
          <form onSubmit={handleThresholdUpdate} className="md:col-span-5 flex items-center space-x-3 w-full">
            <div className="flex-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                <span>TARGET P_T CUTOFF</span>
                <span className="text-[#ff007f] font-black drop-shadow-[0_0_8px_rgba(255,0,127,0.4)]">
                  {inputThreshold} GeV
                </span>
              </div>
              <input 
                type="range" min="20" max="110" 
                className="w-full accent-[#ff007f] h-1 bg-slate-800/80 rounded-lg appearance-none cursor-pointer"
                value={inputThreshold}
                onChange={(e) => setInputThreshold(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              className="bg-gradient-to-r from-blue-600/30 to-purple-600/30 hover:from-blue-500/40 hover:to-purple-500/40 border border-purple-400/40 text-purple-100 font-mono text-xs px-4 py-2 rounded-lg transition-all duration-200 active:scale-95 shadow-md backdrop-blur-md"
            >
              INJECT
            </button>
          </form>
        </div>

        {/* Glossy Telemetry Counters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Evaluated', val: metrics.processed.toLocaleString(), color: 'text-white' },
            { label: 'Retained Events', val: metrics.retained.toLocaleString(), color: 'text-blue-400 drop-shadow-[0_0_12px_rgba(96,165,250,0.3)]' },
            { label: 'Reduction Delta', val: `${parseFloat(metrics.reduction_factor).toFixed(2)}x`, color: 'text-purple-400 drop-shadow-[0_0_12px_rgba(192,132,252,0.3)]' },
            { label: 'Active Invariant', val: `${parseFloat(metrics.current_threshold).toFixed(0)} GeV`, color: 'text-amber-400' }
          ].map((card, i) => (
            <div key={i} className="bg-gradient-to-b from-white/[0.04] to-transparent border border-white/5 rounded-xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              <span className="text-[10px] font-mono text-purple-200/60 block uppercase tracking-wider">{card.label}</span>
              <div className={`text-2xl font-black font-mono mt-1 ${card.color}`}>{card.val}</div>
            </div>
          ))}
        </div>

        {/* Live Rolling Wave Velocity Graphics Container */}
        <div className="bg-[#0b0e29]/50 border border-white/5 rounded-xl p-6 shadow-inner relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 text-[9px] font-mono text-slate-500 pointer-events-none">REFRESH: 200MS</div>
          <span className="text-xs font-mono text-purple-300 block mb-4 uppercase tracking-widest">
            Ingestion Core Wave Velocity
          </span>
          <div className="h-24 flex items-end gap-1 pt-4 border-b border-purple-900/30">
            {speedHistory.map((val, idx) => (
              <div 
                key={idx} 
                className="flex-1 bg-gradient-to-t from-blue-600 via-purple-500 to-[#ff007f] rounded-t-[2px] transition-all duration-300 opacity-80 hover:opacity-100 shadow-[0_0_10px_rgba(147,51,234,0.2)]"
                style={{ height: `${Math.min(100, (val / 1500000) * 100)}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between items-center mt-3 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            <span>Historical Buffering Log Timeline</span>
            <span className="text-[#ff007f] font-bold">
              ~{ (lastProcessed / 5).toLocaleString() } Ev/Sec Velocity Frame
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
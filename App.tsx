
import React, { useState } from 'react';
import { analyzeText, speakText } from './services/geminiService';
import { FactCheckResult } from './types';
import { ClaimCard } from './components/ClaimCard';

const App: React.FC = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [results, setResults] = useState<FactCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'original' | 'corrected'>('original');

  const handleVerify = async () => {
    if (!text.trim()) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeText(text);
      setResults(data);
      setViewMode('original');
    } catch (err: any) {
      setError(err.message || "Failed to analyze text. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (content: string) => {
    if (speaking || !content) return;
    setSpeaking(true);
    try {
      await speakText(content);
    } catch (err) {
      console.error("Speech failed", err);
    } finally {
      setSpeaking(false);
    }
  };

  const applyCorrections = () => {
    if (results?.fullCorrectedText) {
      setText(results.fullCorrectedText);
      setViewMode('original');
      setResults(null);
    }
  };

  const handleClear = () => {
    setText('');
    setResults(null);
    setError(null);
    setViewMode('original');
  };

  return (
    <div className="min-h-screen bg-slate-200 text-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b-4 border-slate-300 px-6 py-5 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-950 rounded-xl flex items-center justify-center shadow-xl">
              <span className="text-white font-black text-2xl">V</span>
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none">VERITAS AI</h1>
              <p className="text-[12px] text-indigo-700 font-black uppercase tracking-[0.2em] mt-1">High-Precision Verification</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={handleClear}
              className="px-6 py-2.5 bg-slate-100 hover:bg-red-600 hover:text-white rounded-xl text-sm font-black text-slate-700 transition-all border-2 border-slate-200"
            >
              RESET
            </button>
            <div className="h-8 w-[2px] bg-slate-200"></div>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-xs font-black text-indigo-700 border-b-2 border-indigo-200 hover:border-indigo-700">BILLING INFO</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Editor Section */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white rounded-[2rem] shadow-2xl border-4 border-slate-300 overflow-hidden">
              <div className="px-8 py-5 border-b-4 border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex gap-2 bg-slate-200 p-1.5 rounded-2xl border-2 border-slate-300 shadow-inner">
                  <button 
                    onClick={() => setViewMode('original')}
                    className={`px-6 py-2 text-sm font-black rounded-xl transition-all ${viewMode === 'original' ? 'bg-white text-slate-950 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    ORIGINAL
                  </button>
                  <button 
                    onClick={() => results && setViewMode('corrected')}
                    disabled={!results}
                    className={`px-6 py-2 text-sm font-black rounded-xl transition-all ${!results ? 'opacity-30 cursor-not-allowed' : ''} ${viewMode === 'corrected' ? 'bg-slate-950 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    CORRECTED DRAFT
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  {viewMode === 'corrected' && results && (
                    <button 
                      onClick={() => handleSpeak(results.fullCorrectedText)}
                      disabled={speaking}
                      className={`p-2 rounded-lg border-2 ${speaking ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-indigo-700 border-slate-300 hover:bg-indigo-50'} shadow-sm transition-all`}
                      title="Listen to corrected text"
                    >
                      <svg className={`w-5 h-5 ${speaking ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                    </button>
                  )}
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-black text-indigo-600 uppercase tracking-widest leading-none">Status</span>
                    <span className="text-xs font-black text-slate-400 mt-1">
                      {loading ? 'ANALYZING...' : viewMode === 'corrected' ? 'OPTIMIZED VERSION' : 'INPUT MODE'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <textarea
                  value={viewMode === 'corrected' && results ? results.fullCorrectedText : text}
                  onChange={(e) => viewMode === 'original' && setText(e.target.value)}
                  readOnly={viewMode === 'corrected' || loading}
                  placeholder="Paste text for integrity verification..."
                  className={`
                    w-full h-[500px] p-10 text-2xl font-bold leading-relaxed focus:outline-none resize-none transition-all
                    ${viewMode === 'corrected' ? 'bg-indigo-100/40 text-slate-900 border-l-8 border-indigo-600' : 'bg-white text-slate-950'}
                    placeholder:text-slate-300
                  `}
                />
                
                {viewMode === 'corrected' && results && (
                  <div className="absolute bottom-10 left-10 right-10 flex justify-center">
                    <button 
                      onClick={applyCorrections}
                      className="bg-indigo-700 text-white px-10 py-5 rounded-2xl font-black text-lg shadow-2xl hover:bg-indigo-800 active:scale-95 transition-all flex items-center gap-4 border-b-4 border-indigo-900"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                      </svg>
                      Apply Precision Corrections
                    </button>
                  </div>
                )}
              </div>

              <div className="p-8 bg-slate-900 flex items-center justify-between border-t-4 border-slate-300">
                <div className="flex flex-col">
                   <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Metrics</p>
                   <p className="text-sm font-black text-white mt-1">
                    {text.trim().split(/\s+/).filter(x => x).length} WORDS | {text.length} CHARS
                  </p>
                </div>
                <button
                  onClick={handleVerify}
                  disabled={loading || !text.trim()}
                  className={`
                    px-12 py-5 rounded-2xl font-black text-xl transition-all shadow-2xl
                    ${loading || !text.trim() ? 'bg-slate-700 text-slate-400 cursor-not-allowed shadow-none' : 'bg-white text-slate-950 hover:bg-indigo-100 active:scale-95'}
                  `}
                >
                  {loading ? (
                    <span className="flex items-center gap-4">
                      <svg className="animate-spin h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      VERIFYING...
                    </span>
                  ) : 'RUN INTEGRITY CHECK'}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-6 bg-red-600 border-4 border-red-800 rounded-3xl flex items-center gap-5 text-white shadow-2xl animate-shake">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-lg text-red-700">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-black text-lg uppercase tracking-widest">CRITICAL ERROR</h4>
                  <p className="font-bold opacity-90">{error}</p>
                </div>
              </div>
            )}
            
            <div className="bg-white p-10 rounded-[2rem] border-4 border-slate-300 shadow-xl">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8 flex items-center gap-3">
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-ping"></div>
                Veritas Epistemic Standards
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
                <div className="space-y-4">
                  <div className="h-4 w-full bg-red-700 rounded-lg shadow-inner"></div>
                  <span className="text-[12px] font-black text-slate-950 uppercase tracking-tight">FACTUAL ERROR</span>
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-full bg-amber-600 rounded-lg shadow-inner"></div>
                  <span className="text-[12px] font-black text-slate-950 uppercase tracking-tight">UNVERIFIED</span>
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-full bg-purple-700 rounded-lg shadow-inner"></div>
                  <span className="text-[12px] font-black text-slate-950 uppercase tracking-tight">SUBJECTIVE</span>
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-full bg-blue-700 rounded-lg shadow-inner"></div>
                  <span className="text-[12px] font-black text-slate-950 uppercase tracking-tight">CITATION</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results Sidebar */}
          <div className="lg:col-span-5 space-y-8">
            {!results && !loading && (
              <div className="h-[650px] border-8 border-dashed border-slate-300 rounded-[3rem] flex flex-col items-center justify-center text-center px-16 bg-slate-100/50 shadow-inner">
                <div className="w-24 h-24 bg-white shadow-2xl rounded-3xl flex items-center justify-center mb-8 border-4 border-slate-200">
                  <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h4 className="text-slate-950 font-black text-2xl mb-4 uppercase tracking-tighter">Engine Standby</h4>
                <p className="text-slate-600 font-bold text-base leading-relaxed">
                  Ready to cross-reference claims against global high-authority indices. Submit text to begin extraction.
                </p>
              </div>
            )}

            {loading && (
              <div className="space-y-8">
                <div className="h-40 bg-white rounded-[2rem] border-4 border-slate-300 animate-pulse"></div>
                <div className="h-80 bg-white rounded-[2rem] border-4 border-slate-300 animate-pulse"></div>
                <div className="h-80 bg-white rounded-[2rem] border-4 border-slate-300 animate-pulse"></div>
              </div>
            )}

            {results && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-12 duration-700">
                <div className="bg-indigo-900 border-4 border-indigo-400 p-10 rounded-[2rem] shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <svg className="w-32 h-32 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45l8.27 14.3H3.73L12 5.45zM11 16h2v2h-2v-2zm0-7h2v5h-2V9z"/></svg>
                  </div>
                  <div className="flex items-start justify-between relative z-10">
                    <h3 className="text-indigo-100 font-black text-xl mb-5 flex items-center gap-4">
                      <div className="p-3 bg-white rounded-2xl text-indigo-950 shadow-xl">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      VERDICT SUMMARY
                    </h3>
                    <button 
                      onClick={() => handleSpeak(results.summary)}
                      disabled={speaking}
                      className={`p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all border border-white/20 ${speaking ? 'bg-white/30 ring-4 ring-indigo-400/30' : ''}`}
                    >
                      <svg className={`w-6 h-6 ${speaking ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-white font-black text-lg leading-relaxed relative z-10 mt-4">{results.summary}</p>
                </div>

                <div className="flex items-center justify-between px-4">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">CLAIM REPOSITORY ({results.claims.length})</h3>
                  {results.claims.some(c => c.status === 'RED') && (
                     <span className="text-[12px] font-black bg-red-600 text-white px-4 py-1.5 rounded-full shadow-lg animate-pulse border-2 border-red-900">ERRORS DETECTED</span>
                  )}
                </div>

                <div className="space-y-8">
                  {results.claims.length > 0 ? (
                    results.claims.map((claim, idx) => (
                      <ClaimCard key={idx} data={claim} />
                    ))
                  ) : (
                    <div className="p-20 text-center bg-white rounded-[2.5rem] border-4 border-slate-300">
                      <p className="text-slate-950 font-black text-lg">NO VERIFIABLE CLAIMS FOUND.</p>
                    </div>
                  )}
                </div>

                {results.searchUrls.length > 0 && (
                  <div className="bg-slate-950 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                    <h4 className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-8">GLOBAL GROUNDING SOURCES</h4>
                    <div className="space-y-4 relative z-10">
                      {results.searchUrls.slice(0, 8).map((url, i) => (
                        <a 
                          key={i} 
                          href={url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-5 p-5 text-[12px] font-black text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border-2 border-white/10 rounded-2xl transition-all shadow-sm"
                        >
                          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-lg group-hover:bg-indigo-500">
                             {i + 1}
                          </div>
                          <span className="truncate flex-1 tracking-tight opacity-80 hover:opacity-100">{url}</span>
                          <svg className="w-5 h-5 opacity-40 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-24 border-t-8 border-slate-300 py-20 px-10 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <div className="space-y-8 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-4">
              <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-xl">V</span>
              </div>
              <span className="text-2xl font-black text-slate-950 tracking-tighter">VERITAS ENGINE</span>
            </div>
            <p className="text-lg font-bold text-slate-600 leading-relaxed max-w-lg mx-auto md:mx-0">
              Eliminating disinformation through automated, real-time synthesis of high-authority verified sources.
            </p>
          </div>
          
          <div className="flex flex-col items-center md:items-end gap-10">
            <div className="text-center md:text-right">
              <span className="text-[12px] font-black text-slate-400 uppercase tracking-[0.4em]">CORE TECHNOLOGY</span>
              <div className="flex items-center justify-center md:justify-end gap-8 mt-4">
                <span className="text-3xl font-black text-slate-300">GEMINI 3 PRO</span>
                <span className="text-3xl font-black text-slate-300">SEARCH</span>
              </div>
            </div>
            
            <div className="flex gap-6">
              <button className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-white hover:bg-indigo-700 transition-all shadow-xl group">
                <svg className="w-8 h-8 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t-2 border-slate-100 mt-12 pt-8 flex justify-center">
           <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">© 2025 VERITAS AI • HIGH-CONTRAST ACCESSIBILITY MODE ACTIVE</p>
        </div>
      </footer>
    </div>
  );
};

export default App;

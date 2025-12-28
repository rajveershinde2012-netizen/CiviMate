
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { ResultDisplay } from './components/ResultDisplay';
import { ComplaintState, HistoryItem, AppLanguage } from './types';
import { analyzeComplaint } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<ComplaintState>({
    complaint: '',
    isLoading: false,
    result: null,
    error: null,
    activeTab: 'report',
    history: [],
    viewingHistoryItem: null,
    selectedLanguage: 'English',
  });

  // Load history on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('civic_history');
    if (savedHistory) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(savedHistory) }));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history on change
  useEffect(() => {
    localStorage.setItem('civic_history', JSON.stringify(state.history));
  }, [state.history]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.complaint.trim()) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const result = await analyzeComplaint(state.complaint, state.selectedLanguage);
      
      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        complaint: state.complaint,
        result: result,
        languageUsed: state.selectedLanguage,
      };

      setState(prev => ({ 
        ...prev, 
        result, 
        isLoading: false,
        history: [newHistoryItem, ...prev.history]
      }));
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: "Oops! Kuch galat ho gaya. Please try again later." 
      }));
    }
  };

  const handleReset = () => {
    setState(prev => ({
      ...prev,
      complaint: '',
      isLoading: false,
      result: null,
      error: null,
      viewingHistoryItem: null,
    }));
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your history?")) {
      setState(prev => ({ ...prev, history: [] }));
    }
  };

  const selectHistoryItem = (item: HistoryItem) => {
    setState(prev => ({ ...prev, viewingHistoryItem: item }));
  };

  const languages: AppLanguage[] = ['English', 'Hindi', 'Telugu', 'Marathi'];

  const suggestions = [
    "Drains are blocked in our street",
    "Water is coming only for 10 minutes",
    "Street lights are not working",
    "Traffic jam near main market area",
  ];

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Tabs */}
        <div className="flex justify-center">
          <div className="bg-slate-200/50 p-1 rounded-2xl flex gap-1">
            <button
              onClick={() => setState(prev => ({ ...prev, activeTab: 'report', viewingHistoryItem: null, result: null }))}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                state.activeTab === 'report' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              New Report
            </button>
            <button
              onClick={() => setState(prev => ({ ...prev, activeTab: 'history', viewingHistoryItem: null, result: null }))}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                state.activeTab === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              My History
              {state.history.length > 0 && (
                <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full text-[10px]">
                  {state.history.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {state.activeTab === 'report' && (
          <div className="space-y-10">
            {!state.result && (
              <>
                <section className="text-center space-y-4">
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                    How can I help your <span className="text-indigo-600">Community</span> today?
                  </h2>
                  <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
                    Report local issues like garbage, water, or traffic. We'll help you understand the problem and guide you on the next steps.
                  </p>
                </section>

                <section className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-8 border border-slate-100">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Language Selector */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 block ml-1">
                        Preferred Language / भाषा चुनें
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {languages.map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setState(prev => ({ ...prev, selectedLanguage: lang }))}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                              state.selectedLanguage === lang
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 block ml-1">
                        Describe your problem / अपनी समस्या बताएं
                      </label>
                      <textarea
                        value={state.complaint}
                        onChange={(e) => setState(prev => ({ ...prev, complaint: e.target.value }))}
                        placeholder={
                          state.selectedLanguage === 'Hindi' ? 'उदाहरण के लिए: कचरा पिछले 3 दिनों से नहीं उठाया गया है...' :
                          state.selectedLanguage === 'Telugu' ? 'ఉదాహరణకు: గత 3 రోజులుగా చెత్త తీయలేదు...' :
                          state.selectedLanguage === 'Marathi' ? 'उदाहरणादाखल: गेल्या ३ दिवसांपासून कचरा उचलला नाहीये...' :
                          'e.g., Garbage has not been collected for the last 3 days...'
                        }
                        className="w-full h-40 px-4 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all outline-none resize-none text-slate-700 bg-slate-50/50"
                        disabled={state.isLoading}
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setState(prev => ({ ...prev, complaint: suggestion }))}
                          className="text-xs font-medium bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full hover:bg-indigo-100 hover:text-indigo-600 transition-colors"
                        >
                          + {suggestion}
                        </button>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={state.isLoading || !state.complaint.trim()}
                      className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
                        state.isLoading || !state.complaint.trim()
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-indigo-200'
                      }`}
                    >
                      {state.isLoading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Analyzing...
                        </>
                      ) : (
                        <>
                          Get Guidance / मदद पाएँ
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </>
                      )}
                    </button>
                  </form>
                </section>
              </>
            )}

            {state.result && (
              <div className="space-y-8">
                <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <span className="text-sm font-medium text-indigo-600 flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-indigo-500"></span>
                    Recent Report Saved to History
                  </span>
                  <button 
                    onClick={handleReset}
                    className="text-slate-500 text-sm font-bold hover:text-indigo-600 transition-colors"
                  >
                    ← New Complaint
                  </button>
                </div>
                <ResultDisplay data={state.result} />
              </div>
            )}
          </div>
        )}

        {state.activeTab === 'history' && (
          <div className="space-y-6">
            {!state.viewingHistoryItem ? (
              <>
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900">Past Reports</h3>
                  {state.history.length > 0 && (
                    <button 
                      onClick={clearHistory}
                      className="text-xs font-bold text-red-500 hover:text-red-600 transition-colors uppercase tracking-wider"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {state.history.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <div className="text-4xl mb-4">📂</div>
                    <p className="text-slate-500 font-medium">No reports saved yet.</p>
                    <button 
                      onClick={() => setState(prev => ({ ...prev, activeTab: 'report' }))}
                      className="mt-4 text-indigo-600 font-bold hover:underline"
                    >
                      Start a new report
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {state.history.map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => selectHistoryItem(item)}
                        className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all cursor-pointer group flex items-start justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{item.result.category}</span>
                            <span className="text-[10px] text-slate-400">• {formatDate(item.timestamp)}</span>
                            <span className="bg-slate-100 text-[9px] px-1.5 py-0.5 rounded font-bold text-slate-500">{item.languageUsed}</span>
                          </div>
                          <p className="text-slate-800 font-medium line-clamp-1">{item.complaint}</p>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-xl group-hover:bg-indigo-50 transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 group-hover:text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Viewing Archived Report ({state.viewingHistoryItem.languageUsed})</p>
                    <p className="text-xs font-medium text-slate-600">{formatDate(state.viewingHistoryItem.timestamp)}</p>
                  </div>
                  <button 
                    onClick={() => setState(prev => ({ ...prev, viewingHistoryItem: null }))}
                    className="text-indigo-600 text-sm font-bold hover:underline"
                  >
                    ← Back to List
                  </button>
                </div>

                <div className="bg-slate-100/50 p-6 rounded-3xl border border-slate-200/50">
                   <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Original Complaint</h4>
                   <p className="text-slate-800 font-medium leading-relaxed italic">"{state.viewingHistoryItem.complaint}"</p>
                </div>

                <ResultDisplay data={state.viewingHistoryItem.result} />
              </div>
            )}
          </div>
        )}

        {state.error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl text-center font-medium animate-pulse">
            {state.error}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default App;

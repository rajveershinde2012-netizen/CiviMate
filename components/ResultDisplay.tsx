
import React from 'react';
import { CivicResponse, CivicCategory } from '../types';

interface ResultDisplayProps {
  data: CivicResponse;
}

const getCategoryIcon = (category: CivicCategory) => {
  switch (category) {
    case CivicCategory.GARBAGE:
      return '🗑️';
    case CivicCategory.WATER:
      return '🚰';
    case CivicCategory.TRAFFIC:
      return '🚥';
    case CivicCategory.SAFETY:
      return '🛡️';
    case CivicCategory.EDUCATION:
      return '📚';
    default:
      return '📋';
  }
};

const getCategoryColor = (category: CivicCategory) => {
  switch (category) {
    case CivicCategory.GARBAGE:
      return 'bg-green-100 text-green-700 border-green-200';
    case CivicCategory.WATER:
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case CivicCategory.TRAFFIC:
      return 'bg-orange-100 text-orange-700 border-orange-200';
    case CivicCategory.SAFETY:
      return 'bg-red-100 text-red-700 border-red-200';
    case CivicCategory.EDUCATION:
      return 'bg-purple-100 text-purple-700 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const getLanguageLabel = (lang: string) => {
  switch (lang.toLowerCase()) {
    case 'hindi': return 'In Hindi / हिंदी में';
    case 'marathi': return 'In Marathi / मराठीत';
    case 'telugu': return 'In Telugu / తెలుగులో';
    default: return `In ${lang}`;
  }
};

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ data }) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Category Header */}
      <div className="flex items-center gap-4">
        <div className={`px-4 py-2 rounded-full border text-sm font-semibold flex items-center gap-2 ${getCategoryColor(data.category as CivicCategory)}`}>
          <span>{getCategoryIcon(data.category as CivicCategory)}</span>
          {data.category}
        </div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Detected: {data.detectedLanguage}
        </div>
      </div>

      {/* Explanation Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Simple English</h3>
          <p className="text-slate-700 leading-relaxed">{data.problemExplanation}</p>
        </div>
        <div className="bg-indigo-50 p-6 rounded-2xl shadow-sm border border-indigo-100">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">
            {getLanguageLabel(data.detectedLanguage)}
          </h3>
          <p className="text-indigo-900 leading-relaxed font-medium">
            {data.localExplanation}
          </p>
        </div>
      </div>

      {/* Actionable Steps */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="bg-amber-100 text-amber-600 p-1.5 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
            </svg>
          </span>
          Next Steps / क्या करें?
        </h3>
        <ul className="space-y-3">
          {data.immediateSteps.map((step, idx) => (
            <li key={idx} className="flex gap-3 text-slate-600">
              <span className="flex-shrink-0 w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-xs font-bold text-slate-500">
                {idx + 1}
              </span>
              <span className="font-medium">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Preventive Tips */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="bg-green-100 text-green-600 p-1.5 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </span>
          Prevention / रोकथाम
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {data.preventiveTips.map((tip, idx) => (
            <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex gap-3 items-start">
              <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
              <p className="text-sm text-slate-600 font-medium">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

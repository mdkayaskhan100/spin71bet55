import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  private static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ErrorBoundary caught a rendering crash]:", error, errorInfo);
    this.setState({ errorInfo });
    
    // Push crash log to localStorage for diagnostic purposes
    try {
      localStorage.setItem('last_app_crash', JSON.stringify({
        message: error.message,
        stack: error.stack,
        time: new Date().toISOString()
      }));
    } catch (_) {}
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#081a1a] border-2 border-red-500/30 w-full max-w-md rounded-[32px] shadow-2xl p-8 relative overflow-hidden flex flex-col text-center items-center">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 shadow-lg border border-red-500/20 mb-6 shrink-0">
              <AlertTriangle size={32} className="animate-bounce" />
            </div>

            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-3">
              সমস্যা হচ্ছে / Something Went Wrong
            </h3>
            
            <p className="text-xs font-bold text-teal-200/70 uppercase tracking-widest mb-6 leading-relaxed">
              সিস্টেম লোড করতে সমস্যা হচ্ছে। অনুগ্রহ করে পৃষ্ঠাটি রিফ্রেশ করুন অথবা অ্যাডমিনের সাথে যোগাযোগ করুন।
            </p>

            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 w-full text-left mb-6 font-mono text-[10px] text-red-400 overflow-x-auto max-h-32 no-scrollbar">
              <p className="font-bold text-white uppercase tracking-wider mb-1">Error Diagnostic Log:</p>
              <p>{this.state.error?.message || "Render compilation mismatch"}</p>
              {this.state.error?.stack && (
                <p className="opacity-50 mt-1 whitespace-pre-wrap">{this.state.error.stack.split('\n').slice(0, 3).join('\n')}</p>
              )}
            </div>

            <div className="flex gap-4 w-full">
              <button 
                onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                className="flex-1 px-5 py-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-teal-200 font-black text-xs uppercase tracking-widest transition-all"
              >
                পাস করুন / Ignore
              </button>
              <button 
                onClick={this.handleReset}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-5 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} className="animate-spin" />
                রিফ্রেশ / Refresh
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Global listener for async/promise rejections
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    // Log to console for diagnostic purposes without disrupting the user experience with popups
    console.warn('[Benign Background Promise Rejection Handled Gracefully]:', event.reason);
  });
}

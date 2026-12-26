import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log diagnostics internally without exposing stack traces to users
    console.error('[Studio ErrorBoundary]', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-[#17191C] px-5 text-[#F3F0E9]"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#2B2E35] bg-[#1F2227] p-8 text-center shadow-2xl">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C5A16B]/40 bg-[#C5A16B]/10 text-[#C5A16B]">
              <AlertTriangle className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-extrabold">خطای غیرمنتظره‌ای رخ داد</h1>
            <p className="mt-2.5 text-sm leading-7 text-[#A5A39D]">
              متأسفانه نمایش این بخش با مشکل روبه‌رو شد. می‌توانید صفحه را مجدداً بارگذاری کنید یا
              به صفحه اصلی برگردید.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn-gold text-xs"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>بارگذاری مجدد</span>
              </button>
              <a href="#/" onClick={() => this.setState({ hasError: false })} className="btn-outline-gold text-xs">
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>صفحه اصلی</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

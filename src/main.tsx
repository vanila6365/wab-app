import React, { StrictMode, Component, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Application error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#FBF6EF] text-[#4A4139] text-center">
          <div className="text-5xl mb-4">🌸</div>
          <h1 className="text-xl font-bold mb-2">กำลังเตรียมระบบให้พร้อมใช้งาน</h1>
          <p className="text-sm text-[#A69C92] mb-6 max-w-sm">
            ระบบตรวจพบการอัปเดตข้อมูล กรุณากดปุ่มด้านล่างเพื่อเริ่มใช้งานใหม่ค่ะ
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-[#8F7FC2] text-white rounded-xl font-medium shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer border-none"
          >
            รีโหลดหน้าเว็บใหม่ 🔄
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);


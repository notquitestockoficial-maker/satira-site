import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocorreu um erro inesperado.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Erro capturado pela aplicação:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] px-6 py-16 text-center text-[#f7efe5]">
          <div className="max-w-md space-y-5 rounded-[22px] border border-[#3a2e36] bg-[#151318] p-8">
            <h1 className="text-2xl font-bold tracking-tight">Algo saiu do esperado</h1>
            <p className="text-sm leading-relaxed text-[#b7aaa2]">
              Não foi possível concluir a operação agora. Tente recarregar a página para continuar navegando.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center rounded-full bg-[#f2a24c] px-6 py-2.5 text-sm font-semibold text-[#17100a] transition-colors hover:bg-[#ffcd83] cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

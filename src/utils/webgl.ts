export interface WebGLSupportInfo {
  supported: boolean;
  isConstrainedViewport: boolean;
}

export function detectWebGLSupport(): WebGLSupportInfo {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: true, isConstrainedViewport: false };
  }

  const isConstrainedViewport = window.innerWidth < 640;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');

    if (!gl) {
      return { supported: false, isConstrainedViewport };
    }

    return { supported: true, isConstrainedViewport };
  } catch {
    return { supported: false, isConstrainedViewport };
  }
}

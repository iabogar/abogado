// Función de fetch con reintentos automáticos
export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries = 3,
  retryDelay = 1000
): Promise<Response> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(15000), // 15 segundos de timeout
      });
      
      if (response.ok) {
        return response;
      }
      
      // Si es error 500, reintentar
      if (response.status === 500 && attempt < maxRetries) {
        console.log(`⚠️ Intento ${attempt}/${maxRetries} falló, reintentando en ${retryDelay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay * attempt));
        continue;
      }
      
      return response;
    } catch (error: any) {
      if (attempt < maxRetries && (error.code === 'UND_ERR_CONNECT_TIMEOUT' || error.name === 'TimeoutError')) {
        console.log(`⚠️ Timeout en intento ${attempt}/${maxRetries}, reintentando en ${retryDelay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay * attempt));
        continue;
      }
      throw error;
    }
  }
  
  throw new Error(`Falló después de ${maxRetries} intentos`);
}
// Sentry en el navegador: solo errores, sin grabación de sesión (Replay),
// porque las pantallas contienen información confidencial de expedientes.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.1,
    dataCollection: { userInfo: false, httpBodies: [], genAI: { inputs: false, outputs: false }, databaseQueryData: false },
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

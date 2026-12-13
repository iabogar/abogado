import PaginaLegal from "@/components/PaginaLegal";

export const metadata = { title: "Términos de uso · IAbogados" };

// BORRADOR: completa los datos entre corchetes y haz revisar este texto por un
// abogado antes de publicarlo en producción.
export default function TerminosPage() {
  return (
    <PaginaLegal titulo="Términos de uso" actualizado="[FECHA DE PUBLICACIÓN]">
      <p>
        Estos términos regulan el uso de la plataforma IAbogados (en adelante, &quot;la Plataforma&quot;), operada por{" "}
        <strong>[NOMBRE O RAZÓN SOCIAL]</strong>, identificado con <strong>[NIT / C.C.]</strong>, con domicilio en{" "}
        <strong>[CIUDAD]</strong>, Colombia. Al crear una cuenta aceptas estos términos.
      </p>

      <h2>1. Qué es IAbogados</h2>
      <p>
        IAbogados es una herramienta de apoyo para profesionales del derecho. Combina una base de normas y jurisprudencia
        tomada de fuentes oficiales con funciones de inteligencia artificial para investigar, analizar, redactar y revisar
        documentos. <strong>No es una firma de abogados, no presta asesoría legal y no reemplaza el criterio profesional.</strong>
      </p>

      <h2>2. Responsabilidad del usuario sobre el contenido generado</h2>
      <ul>
        <li>Todo contenido generado por la Plataforma es un borrador de apoyo que debes revisar antes de usarlo.</li>
        <li>
          La Plataforma verifica automáticamente las citas contra su base de datos y marca las que no puede confirmar. Aun así,
          eres responsable de verificar toda norma, sentencia, plazo y cita en la fuente oficial antes de radicar o entregar
          un documento.
        </li>
        <li>La base de datos puede estar incompleta o desactualizada; la vigencia mostrada es informativa.</li>
        <li>El uso de inteligencia artificial no exime de los deberes profesionales previstos en la Ley 1123 de 2007.</li>
      </ul>

      <h2>3. Cuenta y seguridad</h2>
      <ul>
        <li>Debes suministrar información veraz. La tarjeta profesional es opcional y la Plataforma no la verifica automáticamente.</li>
        <li>Eres responsable de la confidencialidad de tu contraseña y de la actividad de tu cuenta.</li>
        <li>Debes avisarnos de inmediato a <strong>[CORREO DE SOPORTE]</strong> si sospechas un uso no autorizado.</li>
      </ul>

      <h2>4. Información de tus clientes y secreto profesional</h2>
      <p>
        Los expedientes que cargas te pertenecen. Al ingresar información de tus clientes declaras que cuentas con la
        autorización o la base legal necesaria para tratarla y que la usas dentro de tu deber de reserva profesional. Te
        recomendamos no ingresar datos que no sean necesarios para la tarea (por ejemplo, números de identificación completos
        o datos sensibles innecesarios). El tratamiento de estos datos se describe en la Política de tratamiento de datos.
      </p>

      <h2>5. Uso permitido</h2>
      <ul>
        <li>Está prohibido usar la Plataforma para actividades ilícitas, para engañar a autoridades judiciales o para vulnerar derechos de terceros.</li>
        <li>No puedes intentar acceder a cuentas o información de otros usuarios, ni afectar la seguridad o disponibilidad del servicio.</li>
        <li>No puedes revender el acceso sin autorización escrita.</li>
      </ul>

      <h2>6. Planes, pagos y límites</h2>
      <ul>
        <li>Los planes, precios y límites de consultas se muestran en la página de planes. Los límites de consultas se renuevan cada 30 días.</li>
        <li>Los pagos se procesan a través de Wompi. IAbogados no almacena datos de tarjetas.</li>
        <li>[CONDICIONES DE RENOVACIÓN, CANCELACIÓN Y REEMBOLSO — definir y revisar con base en la Ley 1480 de 2011].</li>
      </ul>

      <h2>7. Disponibilidad y limitación de responsabilidad</h2>
      <p>
        La Plataforma se ofrece en fase de desarrollo y puede presentar interrupciones o errores. En la medida permitida por la
        ley, IAbogados no responde por decisiones tomadas con base en el contenido generado sin la verificación profesional
        descrita en estos términos. [AJUSTAR CON ASESORÍA LEGAL].
      </p>

      <h2>8. Suspensión y terminación</h2>
      <p>
        Podemos suspender cuentas que incumplan estos términos. Puedes cancelar tu cuenta en cualquier momento escribiendo a{" "}
        <strong>[CORREO DE SOPORTE]</strong>; tus expedientes se eliminarán según la Política de tratamiento de datos.
      </p>

      <h2>9. Cambios a estos términos</h2>
      <p>Te avisaremos por correo o dentro de la Plataforma cuando estos términos cambien de forma relevante.</p>

      <h2>10. Ley aplicable</h2>
      <p>Estos términos se rigen por las leyes de la República de Colombia.</p>
    </PaginaLegal>
  );
}

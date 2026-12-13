import PaginaLegal from "@/components/PaginaLegal";

export const metadata = { title: "Política de tratamiento de datos · IAbogados" };

// BORRADOR: completa los datos entre corchetes, confirma la ubicación real de
// cada proveedor y haz revisar este texto por un abogado antes de publicarlo.
export default function PrivacidadPage() {
  return (
    <PaginaLegal titulo="Política de tratamiento de datos personales" actualizado="[FECHA DE PUBLICACIÓN]">
      <p>
        Esta política se expide en cumplimiento de la Ley Estatutaria 1581 de 2012, sus decretos reglamentarios y los
        lineamientos de la Superintendencia de Industria y Comercio sobre tratamiento de datos en sistemas de inteligencia
        artificial (Circular Externa 002 de 2024).
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <ul>
        <li>Nombre o razón social: <strong>[NOMBRE O RAZÓN SOCIAL]</strong></li>
        <li>Identificación: <strong>[NIT / C.C.]</strong></li>
        <li>Dirección: <strong>[DIRECCIÓN]</strong></li>
        <li>Correo para ejercer tus derechos: <strong>[CORREO DE PROTECCIÓN DE DATOS]</strong></li>
        <li>Teléfono: <strong>[TELÉFONO]</strong></li>
      </ul>

      <h2>2. Datos que tratamos</h2>
      <ul>
        <li><strong>Datos de registro:</strong> nombre, correo electrónico, especialidad y, si la suministras, número de tarjeta profesional.</li>
        <li><strong>Contenido de expedientes:</strong> la información que tú ingresas sobre tus casos, que puede incluir datos personales de tus clientes y de terceros.</li>
        <li><strong>Datos de uso:</strong> número de consultas de IA, tipo de consulta y datos técnicos necesarios para operar y proteger el servicio.</li>
        <li><strong>Datos de pago:</strong> estado y referencia de las transacciones. Los datos de tarjetas los procesa Wompi; IAbogados no los almacena.</li>
      </ul>

      <h2>3. Finalidades</h2>
      <ul>
        <li>Crear y administrar tu cuenta y prestarte el servicio contratado.</li>
        <li>Procesar tus consultas con inteligencia artificial y guardar tus expedientes.</li>
        <li>Gestionar pagos, planes y límites de uso.</li>
        <li>Mantener la seguridad de la plataforma, prevenir fraudes y atender solicitudes de soporte.</li>
        <li>Enviarte comunicaciones sobre el servicio. Las comunicaciones comerciales solo si las autorizas.</li>
      </ul>
      <p>
        <strong>No usamos el contenido de tus expedientes para entrenar modelos de inteligencia artificial</strong> ni lo
        compartimos con fines comerciales.
      </p>

      <h2>4. Datos de tus clientes</h2>
      <p>
        Respecto de la información de tus clientes, tú actúas como responsable y IAbogados como encargado del tratamiento:
        la tratamos únicamente para prestarte el servicio y siguiendo tus instrucciones. Te recomendamos ingresar solo los
        datos necesarios para cada tarea.
      </p>

      <h2>5. Proveedores (encargados) y transferencia internacional</h2>
      <p>Para operar la plataforma usamos proveedores que pueden tratar datos fuera de Colombia:</p>
      <ul>
        <li><strong>Anthropic</strong> (Estados Unidos): procesa el texto de las consultas para generar las respuestas de IA.</li>
        <li><strong>Turso</strong>: base de datos donde se almacenan cuentas y expedientes. [CONFIRMAR REGIÓN DE ALOJAMIENTO].</li>
        <li><strong>Vercel</strong>: alojamiento de la aplicación. [CONFIRMAR REGIÓN].</li>
        <li><strong>Wompi</strong> (Colombia): procesamiento de pagos.</li>
        <li><strong>Sentry</strong>: registro de errores técnicos (configurado para no enviar contenido de expedientes).</li>
      </ul>
      <p>
        Al aceptar esta política autorizas esta transmisión y transferencia internacional de datos, que se realiza con
        proveedores que ofrecen medidas de seguridad adecuadas.
      </p>

      <h2>6. Tus derechos</h2>
      <p>Como titular de los datos tienes derecho a:</p>
      <ul>
        <li>Conocer, actualizar y rectificar tus datos.</li>
        <li>Solicitar prueba de la autorización otorgada.</li>
        <li>Ser informado sobre el uso que se ha dado a tus datos.</li>
        <li>Presentar quejas ante la Superintendencia de Industria y Comercio.</li>
        <li>Revocar la autorización y solicitar la supresión de tus datos cuando no exista un deber legal o contractual de conservarlos.</li>
        <li>Acceder gratuitamente a tus datos.</li>
      </ul>

      <h2>7. Cómo ejercer tus derechos</h2>
      <p>
        Escribe a <strong>[CORREO DE PROTECCIÓN DE DATOS]</strong> indicando tu nombre, el correo de tu cuenta y tu solicitud.
        Las consultas se responden en un máximo de diez (10) días hábiles y los reclamos en un máximo de quince (15) días
        hábiles, prorrogables en los términos de la Ley 1581 de 2012.
      </p>

      <h2>8. Seguridad y conservación</h2>
      <ul>
        <li>Las contraseñas se guardan cifradas (hash) y el acceso a cada expediente está restringido a la cuenta que lo creó.</li>
        <li>Conservamos los datos mientras tengas una cuenta activa. Si eliminas un expediente o tu cuenta, los datos se borran de la base de datos principal en un plazo máximo de [PLAZO] días.</li>
      </ul>

      <h2>9. Vigencia</h2>
      <p>Esta política rige desde su publicación. Te informaremos de cualquier cambio sustancial.</p>
    </PaginaLegal>
  );
}

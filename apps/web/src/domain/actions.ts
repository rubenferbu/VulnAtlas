export const actions = new Map<string, string>([
  [
    "Apply mitigations in accordance with vendor instructions, ensuring compliance with CISA’s BOD 26-04 Prioritizing Security Updates Based on Risk (see URL in Notes) guidance and CISA’s “Forensics Triage Requirements” (see URL in Notes). Follow applicable BOD 26-04 guidance for cloud services or discontinue use of the product if mitigations are unavailable. Stakeholders are responsible for evaluating each asset's internet exposure and ensuring adherence to BOD 26-04 patching guidelines.",
    'Aplica las mitigaciones del fabricante. CISA pide evaluar la exposición a Internet, priorizar los parches según el riesgo y seguir sus requisitos de análisis forense y la directiva BOD 26-04 cuando corresponda, también en la nube. Si no hay mitigación, deja de usar el producto.',
  ],
  [
    'Apply mitigations per vendor instructions, follow applicable BOD 22-01 guidance for cloud services, or discontinue use of the product if mitigations are unavailable.',
    'Aplica las mitigaciones del fabricante. En servicios en la nube sigue la BOD 22-01 cuando corresponda. Si no hay mitigación, deja de usar el producto.',
  ],
  [
    'Apply mitigations per vendor instructions or discontinue use of the product if mitigations are unavailable.',
    'Aplica las mitigaciones del fabricante. Si no existen, deja de usar el producto.',
  ],
  [
    'Apply updates per vendor instructions.',
    'Instala las actualizaciones siguiendo las instrucciones del fabricante.',
  ],
  [
    'The KEV due date refers to the deadline by which FCEB agencies are expected to review and begin implementing the guidance outlined in Emergency Directive (ED) 25-03 (URL listed below in Notes). Agencies must follow the mitigation steps provided by CISA (URL listed below in Notes) and vendor’s instructions (URL listed below in Notes). Adhere to the applicable BOD 22-01 guidance for cloud services or discontinue use of the product if mitigations are not available.',
    'Sigue las medidas de CISA y del fabricante. Para las agencias federales estadounidenses afectadas rige la ED 25-03. En la nube aplica la BOD 22-01 cuando corresponda. Retira el producto si no hay mitigación.',
  ],
  [
    'The impacted product is end-of-life and should be disconnected if still in use.',
    'El producto ha llegado al final de su vida útil. Desconéctalo si sigue en uso.',
  ],
  [
    'Apply remediations or mitigations per vendor instructions or discontinue use of the product if remediation or mitigations are unavailable.',
    'Aplica las correcciones o mitigaciones del fabricante. Si no hay ninguna disponible, deja de usar el producto.',
  ],
  [
    'Apply mitigations as set forth in the CISA instructions linked below.',
    'Sigue las medidas de mitigación específicas que CISA enlaza en el registro original.',
  ],
  [
    'Apply mitigations as set forth in the CISA instructions linked below to include conducting hunt activities, taking remediation actions if applicable, and applying updates prior to returning a device to service.',
    'Sigue las medidas de CISA. Antes de volver a poner el equipo en servicio, revisa si hubo intrusión, remedia los hallazgos e instala las actualizaciones.',
  ],
  [
    'As Ivanti CSA 4.6.x has reached End-of-Life status, users are urged to remove CSA 4.6.x from service or upgrade to the 5.0.x line, or later, of supported solution.',
    'Retira Ivanti CSA 4.6.x, que ya no tiene soporte, o migra a una versión compatible de la rama 5.0.x o posterior.',
  ],
  [
    'This vulnerability affects legacy D-Link products. All associated hardware revisions have reached their end-of-life (EOL) or end-of-service (EOS) life cycle and should be retired and replaced per vendor instructions.',
    'Estas revisiones de hardware D-Link han quedado sin soporte. Retíralas y sustitúyelas según las instrucciones del fabricante.',
  ],
  [
    'Apply updates per vendor instructions or discontinue use of the product if updates are unavailable.',
    'Actualiza según las instrucciones del fabricante. Si no hay actualización, deja de usar el producto.',
  ],
  [
    'The vendor D-Link published an advisory stating the fix under CVE-2018-20114 properly patches KEV entry CVE-2018-6530. If the device is still supported, apply updates per vendor instructions. If the affected device has since entered its end-of-life, it should be disconnected if still in use.',
    'D-Link indica que la corrección de CVE-2018-20114 también resuelve CVE-2018-6530. Actualiza el dispositivo si aún tiene soporte. En caso contrario, desconéctalo.',
  ],
  [
    'Apply mitigations and kill all active and persistent sessions per vendor instructions [https://www.netscaler.com/blog/news/cve-2023-4966-critical-security-update-now-available-for-netscaler-adc-and-netscaler-gateway/] OR discontinue use of the product if mitigations are unavailable.',
    'Aplica las mitigaciones del fabricante y cierra todas las sesiones activas y persistentes. Si no hay mitigación, deja de usar el producto.',
  ],
]);

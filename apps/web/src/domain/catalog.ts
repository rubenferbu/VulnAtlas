export type RecordKEV = {
  id: string;
  vendor: string;
  product: string;
  date: string;
  cwe: string;
};
export function catalog(text: string): RecordKEV[] {
  const seen = new Set<string>();
  if (text.length > 5000000) throw Error('Exceso de datos');
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const [id, vendor, product, date, cwe, ...extra] = line.split('\t');
      if (
        extra.length ||
        seen.has(id) ||
        !/^CVE-\d{4}-\d{4,9}$/.test(id) ||
        !/^(CWE-\d{1,6}|Sin CWE)$/.test(cwe) ||
        !/^\d{4}-\d\d-\d\d$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        ![vendor, product].every((s) =>
          /^[\p{L}\p{M}\p{N}\p{Zs}_,.()+/!:'&–-]{1,256}$/u.test(s),
        )
      )
        throw Error('Registro KEV inválido');
      seen.add(id);
      return { id, vendor, product, date, cwe };
    });
}

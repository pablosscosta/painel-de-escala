// Validates a schedule JSON with the same rules as the site, so an invalid real schedule fails the
// deploy instead of reaching people as an error message (docs/adr/0002).
// Usage: node scripts/validate-escala.ts [path], defaulting to src/data/escala.json.
import { existsSync, readFileSync } from 'node:fs';
import { validateSchedule } from '../src/lib/validateSchedule.ts';

const path = process.argv[2] ?? 'src/data/escala.json';

function readJson(file: string): unknown {
  if (!existsSync(file)) {
    console.error(
      `Arquivo não encontrado: ${file}. Crie a escala real nele ou passe outro caminho.`,
    );
    process.exit(1);
  }
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`Não consegui ler ${file} como JSON: ${reason}`);
    process.exit(1);
  }
}

const result = validateSchedule(readJson(path));
if (!result.ok) {
  console.error(`Escala inválida em ${path}:\n- ${result.errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Escala válida: ${path}`);

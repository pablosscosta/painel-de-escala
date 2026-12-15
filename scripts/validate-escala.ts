// Validates the schedule and the colleagues JSON with the same rules as the site, so invalid real
// data fails the deploy instead of reaching people as an error message (docs/adr/0002, 0006).
// Usage: node scripts/validate-escala.ts [schedule] [colleagues], defaulting to
// src/data/escala.json and src/data/colegas.json.
import { existsSync, readFileSync } from 'node:fs';
import { validateColleagues } from '../src/lib/validateColleagues.ts';
import { validateSchedule } from '../src/lib/validateSchedule.ts';

const schedulePath = process.argv[2] ?? 'src/data/escala.json';
const colleaguesPath = process.argv[3] ?? 'src/data/colegas.json';

function readJson(file: string): unknown {
  if (!existsSync(file)) {
    console.error(
      `Arquivo não encontrado: ${file}. Crie o arquivo real nele ou passe outro caminho.`,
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

function fail(title: string, file: string, errors: string[]): never {
  console.error(`${title} em ${file}:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

// The colleagues are checked against the schedule's period and store hours, so it comes first.
const schedule = validateSchedule(readJson(schedulePath));
if (!schedule.ok) {
  fail('Escala inválida', schedulePath, schedule.errors);
}
console.log(`Escala válida: ${schedulePath}`);

const colleagues = validateColleagues(readJson(colleaguesPath), schedule.schedule);
if (!colleagues.ok) {
  fail('Colegas inválidas', colleaguesPath, colleagues.errors);
}
console.log(`Colegas válidas: ${colleaguesPath}`);

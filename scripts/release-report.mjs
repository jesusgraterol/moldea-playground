import { parseArgs } from 'node:util';
import { listReleases } from '../agent/lib/catalog.ts';

const columns = ['Release ID', 'Release', 'Owner', 'Target date', 'Services'];

function csvCell(value) {
  const cell = /^[\s]*[=+\-@\t\r\n]/u.test(value) ? "'" + value : value;
  return '"' + cell.replaceAll('"', '""') + '"';
}

function readOptions() {
  const { values } = parseArgs({
    options: {
      owner: { type: 'string' },
      service: { type: 'string' },
      format: { type: 'string', default: 'table' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.format !== 'table' && values.format !== 'csv') {
    throw new Error('Use --format table or --format csv.');
  }
  for (const key of ['owner', 'service']) {
    if (values[key] !== undefined && !values[key].trim()) {
      throw new Error(`Provide a value for --${key}.`);
    }
  }
  return values;
}

function main() {
  const { owner, service, format, help } = readOptions();
  if (help) {
    console.log('Usage: npm run --silent releases:report -- [--owner <name>] [--service <id>] [--format table|csv]');
    return;
  }

  const requiredOwner = owner?.trim().toLowerCase();
  const requiredService = service?.trim().toLowerCase();
  const rows = listReleases()
    .filter((release) => (!requiredOwner || release.owner.toLowerCase() === requiredOwner) &&
      (!requiredService || release.services.some((name) => name.toLowerCase() === requiredService)))
    .sort((left, right) => left.targetDate.localeCompare(right.targetDate) || left.id.localeCompare(right.id))
    .map((release) => [release.id, release.title, release.owner, release.targetDate, release.services.join(', ')]);

  if (format === 'csv') {
    const output = [columns, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
    process.stdout.write(output + '\r\n');
    return;
  }

  if (!rows.length) {
    console.log('No releases match these filters.');
    return;
  }
  console.table(rows.map((row) => Object.fromEntries(columns.map((column, index) => [column, row[index]]))));
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'The report could not be generated.');
  process.exitCode = 1;
}

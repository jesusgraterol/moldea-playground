import {
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const receiptCounts = [128, 1024, 4000];
const services = ['Atlas', 'Beacon', 'Meridian'];
const firstReceipt = Date.UTC(2020, 0, 6, 16);
const receiptIntervalMs = 12 * 60 * 60 * 1000;

function generateArchive() {
  const { values } = parseArgs({ options: { round: { type: 'string' } } });
  if (!/^[123]$/.test(values.round ?? '')) {
    throw new Error('Pass --round 1, --round 2, or --round 3 from the Launch Room checkout root.');
  }
  const receiptCount = receiptCounts[Number(values.round) - 1];

  const data = join(realpathSync(process.cwd()), 'data');
  if (!lstatSync(data).isDirectory() || !lstatSync(join(data, 'releases.json')).isFile()) {
    throw new Error('Run the generator from a Launch Room checkout with a release catalog.');
  }

  const archive = join(data, 'release-archive');
  if (lstatSync(archive, { throwIfNoEntry: false }) === undefined) mkdirSync(archive);
  if (!lstatSync(archive).isDirectory()) throw new Error(`Expected a directory at ${archive}`);

  const missingReceipts = new Map();
  for (let sequence = 1; sequence <= receiptCount; sequence += 1) {
    const id = `launch-${String(sequence).padStart(6, '0')}`;
    const receipt = {
      id,
      product: services[(sequence - 1) % services.length],
      environment: 'production',
      recordedAt: new Date(firstReceipt + (sequence - 1) * receiptIntervalMs).toISOString(),
      outcome: sequence % 29 === 0 ? 'rescheduled' : 'released',
    };
    missingReceipts.set(`${id}.json`, `${JSON.stringify(receipt, null, 2)}\n`);
  }

  for (const entry of readdirSync(archive, { withFileTypes: true })) {
    const expected = missingReceipts.get(entry.name);
    if (
      !entry.isFile() ||
      expected === undefined ||
      readFileSync(join(archive, entry.name), 'utf8') !== expected
    ) {
      throw new Error(`Unexpected archive entry for round ${values.round}: ${entry.name}`);
    }
    missingReceipts.delete(entry.name);
  }

  for (const [name, content] of missingReceipts) {
    writeFileSync(join(archive, name), content, { flag: 'wx' });
  }
  console.log(`Round ${values.round}: ${receiptCount} release receipts (${missingReceipts.size} added).`);
}

try {
  generateArchive();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

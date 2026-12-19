const XLSX = require('xlsx');
const { parse } = require('csv-parse/sync');
const Application = require('../models/Application');
const { REQUIRED_COLUMNS } = require('../config/constants');
const { httpError, makeDedupeKey, isValidEmail } = require('../utils/helpers');

// Alternative column names that mean one of the required columns
const HEADER_ALIASES = {
  role_applied: 'role',
  applied_role: 'role',
};

const PARSE_OPTIONS = {
  bom: true,
  trim: true,
  skip_empty_lines: true,
  relax_column_count: true,
};

const clean = (value) => String(value ?? '').trim();

const normalizeHeader = (header) => {
  const key = clean(header).toLowerCase().replace(/[\s-]+/g, '_');
  return HEADER_ALIASES[key] || key;
};

// Excel files are converted to CSV text so both formats share one parser
const toCsvBuffer = (buffer, filename) => {
  if (!/\.xlsx$/i.test(filename || '')) {
    return buffer;
  }

  let sheet;
  try {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    sheet = workbook.Sheets[workbook.SheetNames[0]];
  } catch {
    throw httpError(400, 'The Excel file could not be read. Please check the file and try again.');
  }

  if (!sheet) {
    throw httpError(400, 'The Excel file is empty.');
  }

  return Buffer.from(XLSX.utils.sheet_to_csv(sheet));
};

const parseCsvBuffer = (buffer) => {
  if (!buffer || buffer.length === 0) {
    throw httpError(400, 'The file is empty.');
  }

  let rows;
  try {
    const [headerRow] = parse(buffer, { ...PARSE_OPTIONS, to_line: 1 });
    if (!headerRow) {
      throw httpError(400, 'The file is empty.');
    }

    const headers = headerRow.map(normalizeHeader);
    const missing = REQUIRED_COLUMNS.filter((col) => !headers.includes(col));
    if (missing.length) {
      throw httpError(400, `Missing required column(s): ${missing.join(', ')}`);
    }

    rows = parse(buffer, {
      ...PARSE_OPTIONS,
      columns: (header) => header.map(normalizeHeader),
    });
  } catch (err) {
    if (err.status) throw err;
    throw httpError(400, `The file could not be read: ${err.message}`);
  }

  if (rows.length === 0) {
    throw httpError(400, 'The file has a header but no data rows.');
  }

  return rows;
};

const importApplicationsFromCsv = async (buffer, ownerId, filename) => {
  const rows = parseCsvBuffer(toCsvBuffer(buffer, filename));

  const summary = {
    totalRows: rows.length,
    inserted: 0,
    duplicates: 0,
    invalidEmails: 0,
    incompleteRowsSkipped: 0,
    errors: [],
  };

  const candidates = [];
  const seenInFile = new Set();

  rows.forEach((raw, index) => {
    const line = index + 2; // +1 for header, +1 for 1-based numbering
    const row = {
      name: clean(raw.name),
      email: clean(raw.email).toLowerCase(),
      role: clean(raw.role),
      city: clean(raw.city),
    };

    if (!row.name || !row.email || !row.role || !row.city) {
      summary.incompleteRowsSkipped += 1;
      summary.errors.push({ line, message: 'Missing name, email, role or city' });
      return;
    }

    const dedupeKey = makeDedupeKey(row);
    if (seenInFile.has(dedupeKey)) {
      summary.duplicates += 1;
    }
    seenInFile.add(dedupeKey);

    candidates.push({
      ...row,
      owner: ownerId,
      dedupeKey,
      isEmailValid: isValidEmail(row.email),
    });
  });

  // Duplicates are saved and highlighted; the "Remove duplicates" button deletes the extra copies
  if (candidates.length) {
    const existing = await Application.find({
      owner: ownerId,
      dedupeKey: { $in: candidates.map((c) => c.dedupeKey) },
    })
      .select('dedupeKey')
      .lean();
    const existingKeys = new Set(existing.map((e) => e.dedupeKey));
    summary.duplicates += candidates.filter((c) => existingKeys.has(c.dedupeKey)).length;
  }

  if (candidates.length) {
    await Application.insertMany(candidates, { ordered: false });
  }

  summary.inserted = candidates.length;
  summary.invalidEmails = candidates.filter((c) => !c.isEmailValid).length;

  return summary;
};

module.exports = { importApplicationsFromCsv };
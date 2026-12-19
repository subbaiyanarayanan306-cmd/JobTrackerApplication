const mongoose = require('mongoose');
const { stringify } = require('csv-stringify/sync');
const Application = require('../models/Application');
const { STATUSES } = require('../config/constants');
const { importApplicationsFromCsv } = require('../services/importService');
const { httpError, escapeRegex, asyncHandler } = require('../utils/helpers');

// Builds the query shared by list and export: always scoped to the owner,
// with optional search by name/role and filters by city and status
const buildFilter = (query, owner) => {
  const filter = { owner };

  if (query.q && query.q.trim()) {
    const pattern = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [{ name: pattern }, { role: pattern }];
  }

  if (query.city && query.city.trim()) {
    filter.city = new RegExp(`^${escapeRegex(query.city.trim())}$`, 'i');
  }

  if (query.status && STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  return filter;
};

exports.uploadCsv = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw httpError(400, 'No file was uploaded. Choose a CSV file and try again.');
  }
  const result = await importApplicationsFromCsv(req.file.buffer, req.user.id, req.file.originalname);
  res.status(201).json(result);
});

// Dedupe keys that appear more than once across ALL of this user's records
const duplicateKeysFor = async (owner) => {
  const groups = await Application.aggregate([
    { $match: { owner: new mongoose.Types.ObjectId(owner) } },
    { $group: { _id: '$dedupeKey', count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);
  return new Set(groups.map((g) => g._id));
};

exports.listApplications = asyncHandler(async (req, res) => {
  const [applications, duplicateKeys] = await Promise.all([
    Application.find(buildFilter(req.query, req.user.id)).sort({ createdAt: -1 }).lean(),
    duplicateKeysFor(req.user.id),
  ]);
  res.json(
    applications.map((app) => ({ ...app, isDuplicate: duplicateKeys.has(app.dedupeKey) }))
  );
});

exports.listCities = asyncHandler(async (req, res) => {
  const cities = await Application.distinct('city', { owner: req.user.id });
  res.json(cities.sort((a, b) => a.localeCompare(b)));
});

exports.exportApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find(buildFilter(req.query, req.user.id))
    .sort({ createdAt: -1 })
    .lean();

  const rows = applications.map((app) => ({
    name: app.name,
    email: app.email,
    role: app.role,
    city: app.city,
    status: app.status,
    validEmail: app.isEmailValid ? 'Yes' : 'No',
    addedOn: new Date(app.createdAt).toISOString(),
  }));

  const csv = stringify(rows, {
    header: true,
    columns: [
      { key: 'name', header: 'Name' },
      { key: 'email', header: 'Email' },
      { key: 'role', header: 'Role' },
      { key: 'city', header: 'City' },
      { key: 'status', header: 'Status' },
      { key: 'validEmail', header: 'Valid Email' },
      { key: 'addedOn', header: 'Added On' },
    ],
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="applications.csv"');
  res.send(csv);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    throw httpError(400, 'Invalid record ID');
  }
  if (!STATUSES.includes(status)) {
    throw httpError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  }

  const application = await Application.findOneAndUpdate(
    { _id: id, owner: req.user.id },
    { status },
    { new: true }
  ).lean();

  if (!application) {
    throw httpError(404, 'Record not found');
  }
  res.json(application);
});

exports.deleteApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw httpError(400, 'Invalid record ID');
  }

  const deleted = await Application.findOneAndDelete({ _id: id, owner: req.user.id });
  if (!deleted) {
    throw httpError(404, 'Record not found');
  }
  res.json({ message: 'Record deleted' });
});

// Keeps the oldest record for each duplicate key (for this user) and removes the rest
exports.removeDuplicates = asyncHandler(async (req, res) => {
  const records = await Application.find({ owner: req.user.id })
    .sort({ createdAt: 1 })
    .select('_id dedupeKey')
    .lean();

  const seen = new Set();
  const idsToRemove = [];

  for (const record of records) {
    if (seen.has(record.dedupeKey)) {
      idsToRemove.push(record._id);
    } else {
      seen.add(record.dedupeKey);
    }
  }

  if (idsToRemove.length) {
    await Application.deleteMany({ _id: { $in: idsToRemove }, owner: req.user.id });
  }

  res.json({ removed: idsToRemove.length });
});
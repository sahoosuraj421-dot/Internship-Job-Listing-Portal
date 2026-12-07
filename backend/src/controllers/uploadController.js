const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ApiError, asyncHandler } = require('../middleware/error');

const UPLOAD_DIR = path.resolve(__dirname, '../../uploads/resumes');
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

const MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function hasValidMagicBytes(ext, buffer) {
  if (buffer.length < 4) return false;
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.docx') {
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  if (ext === '.doc') {
    return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
  }
  return false;
}

exports.uploadResume = asyncHandler(async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawName = typeof body.fileName === 'string' ? body.fileName.trim() : '';
  const rawData = typeof body.data === 'string' ? body.data.trim() : '';

  if (!rawName || !rawData) {
    throw new ApiError(400, 'Resume file name and file content are required');
  }

  const baseName = path.basename(rawName);
  const ext = path.extname(baseName).toLowerCase();
  if (!MIME_BY_EXT[ext]) {
    throw new ApiError(400, 'Only PDF, DOC, and DOCX resume files are supported');
  }

  const base64Payload = rawData.includes(',') ? rawData.split(',')[1] : rawData;
  const buffer = Buffer.from(base64Payload, 'base64');

  if (!buffer.length) {
    throw new ApiError(400, 'Uploaded resume file is empty');
  }
  if (buffer.length > MAX_BYTES) {
    throw new ApiError(400, 'Resume file size must not exceed 2 MB');
  }
  if (!hasValidMagicBytes(ext, buffer)) {
    throw new ApiError(400, 'File content does not match a valid PDF, DOC, or DOCX document');
  }

  await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
  const storedName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const targetPath = path.join(UPLOAD_DIR, storedName);
  await fs.promises.writeFile(targetPath, buffer);

  res.status(201).json({
    success: true,
    data: {
      resumeUrl: `/api/v1/uploads/resumes/${storedName}`,
      fileName: baseName.slice(0, 120),
      size: buffer.length,
    },
  });
});

exports.getResume = asyncHandler(async (req, res) => {
  const filename = req.params.filename || '';
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    throw new ApiError(400, 'Invalid resume filename');
  }

  const ext = path.extname(filename).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    throw new ApiError(404, 'Resume not found');
  }

  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
    throw new ApiError(400, 'Invalid resume path');
  }

  try {
    await fs.promises.access(resolvedPath, fs.constants.R_OK);
  } catch {
    throw new ApiError(404, 'Resume file not found');
  }

  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  fs.createReadStream(resolvedPath).pipe(res);
});

const prisma = require('../db/prisma');
const { buildFeatureLogRecord, normalizePayload } = require('./edgeEventService');
const { generateMediaId } = require('../utils/edgeIds');
const { ingestionError } = require('../utils/ingestionErrors');

const URL_MEDIA_TYPES = {
  video: 'clip',
  clip: 'clip',
  snapshot: 'snapshot',
  thumbnail: 'thumbnail',
  playback: 'playback',
  image: 'snapshot',
};

function resolveStoragePath(media) {
  const path =
    media.storage_path ||
    media.storagePath ||
    media.storage_url ||
    media.storageUrl ||
    media.image_url ||
    media.imageUrl ||
    media.image_path ||
    media.imagePath ||
    media.video_url ||
    media.videoUrl ||
    media.snapshot_url ||
    media.snapshotUrl;

  if (!path || typeof path !== 'string' || !path.trim()) {
    throw ingestionError(
      'media must include storage_path, storage_url, image_url, image_path, video_url, or snapshot_url',
      400,
      'MEDIA_STORAGE_REQUIRED'
    );
  }

  return path.trim();
}

function inferMediaType(media, storagePath) {
  if (media.media_type || media.mediaType) {
    return media.media_type || media.mediaType;
  }

  const hinted = media.media_kind || media.kind;
  if (hinted && URL_MEDIA_TYPES[hinted]) {
    return URL_MEDIA_TYPES[hinted];
  }

  const lower = storagePath.toLowerCase();
  if (/\.(mp4|webm|mov|avi|mkv)(\?|$)/.test(lower)) return 'clip';
  if (/\.(jpg|jpeg|png|gif|webp|bmp)(\?|$)/.test(lower)) return 'snapshot';
  if (lower.includes('playback')) return 'playback';

  return 'snapshot';
}

function inferMimeType(media, storagePath, mediaType) {
  if (media.mime_type || media.mimeType) {
    return media.mime_type || media.mimeType;
  }

  const lower = storagePath.toLowerCase();
  if (lower.includes('.png')) return 'image/png';
  if (lower.includes('.webp')) return 'image/webp';
  if (lower.includes('.gif')) return 'image/gif';
  if (lower.includes('.mp4')) return 'video/mp4';
  if (lower.includes('.webm')) return 'video/webm';
  if (mediaType === 'clip' || mediaType === 'playback') return 'video/mp4';
  if (mediaType === 'snapshot' || mediaType === 'thumbnail') return 'image/jpeg';
  return null;
}

function buildAlertMediaRecord(featureLog, mediaInput) {
  const storagePath = resolveStoragePath(mediaInput);
  const mediaType = inferMediaType(mediaInput, storagePath);
  const metadata = normalizePayload(mediaInput.metadata);
  const featurePayload = featureLog.payload || {};

  const alertId =
    mediaInput.alert_id ||
    mediaInput.alertId ||
    featurePayload.alert_id ||
    featurePayload.alertId ||
    null;

  const detectionId =
    mediaInput.detection_id ||
    mediaInput.detectionId ||
    featurePayload.detection_id ||
    featurePayload.detectionId ||
    null;

  const cameraId =
    mediaInput.camera_id ||
    mediaInput.cameraId ||
    metadata.camera_id ||
    metadata.cameraId ||
    featurePayload.camera_id ||
    featurePayload.cameraId ||
    null;

  return {
    mediaId: mediaInput.media_id || mediaInput.mediaId || generateMediaId(),
    organizationId: featureLog.organizationId,
    branchId: featureLog.branchId,
    edgeNodeId: featureLog.edgeNodeId,
    alertId,
    detectionId,
    cameraId,
    mediaType,
    storagePath,
    mimeType: inferMimeType(mediaInput, storagePath, mediaType),
    sizeBytes:
      mediaInput.size_bytes != null || mediaInput.sizeBytes != null
        ? BigInt(mediaInput.size_bytes ?? mediaInput.sizeBytes)
        : null,
    metadata: {
      ...metadata,
      ...(storagePath.startsWith('http') ? { source_url: storagePath } : { source_path: storagePath }),
    },
    ...(mediaInput.captured_at || mediaInput.capturedAt
      ? { capturedAt: new Date(mediaInput.captured_at || mediaInput.capturedAt) }
      : {}),
  };
}

async function ingestAlert({ feature_log: featureLogInput, media: mediaInput }) {
  const featureLogRecord = buildFeatureLogRecord({
    ...featureLogInput,
    source: featureLogInput.source || 'edge.alert',
  });

  const mediaRecord = buildAlertMediaRecord(
    {
      ...featureLogRecord,
      payload: featureLogRecord.payload,
    },
    mediaInput
  );

  const correlationId =
    featureLogRecord.correlationId || mediaRecord.alertId || mediaRecord.mediaId;

  const result = await prisma.$transaction(async (tx) => {
    const featureLog = await tx.featureLog.create({
      data: {
        ...featureLogRecord,
        correlationId,
        payload: {
          ...featureLogRecord.payload,
          alert_id: mediaRecord.alertId,
          detection_id: mediaRecord.detectionId,
          camera_id: mediaRecord.cameraId,
          media_id: mediaRecord.mediaId,
          media_type: mediaRecord.mediaType,
        },
      },
    });

    const alertMedia = await tx.alertMedia.create({
      data: {
        ...mediaRecord,
        alertId: mediaRecord.alertId || featureLog.logId,
      },
    });

    return { featureLog, alertMedia };
  });

  return result;
}

module.exports = {
  ingestAlert,
  buildAlertMediaRecord,
  resolveStoragePath,
};

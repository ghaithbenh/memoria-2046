const ONE_MB = 1024 * 1024;

/** JSON and form bodies. */
export const MAX_JSON_BODY = '1mb';

/** Maximum image accepted by the future vision endpoint (P7). */
export const MAX_UPLOAD_BYTES = 8 * ONE_MB;

/** Hard ceiling before any parser runs, including multipart overhead. */
export const MAX_REQUEST_BYTES = 9 * ONE_MB;

/**
 * Pass these to the vision route's FileInterceptor:
 * `FileInterceptor('image', { limits: VISION_UPLOAD_LIMITS })`.
 */
export const VISION_UPLOAD_LIMITS = {
  fileSize: MAX_UPLOAD_BYTES,
  files: 1,
  fields: 10,
} as const;

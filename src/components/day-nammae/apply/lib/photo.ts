import {
  MAX_PHOTO_FILE_SIZE_BYTES,
  MAX_PHOTO_FILE_SIZE_LABEL,
  MAX_PHOTO_DIMENSION,
  INITIAL_PHOTO_JPEG_QUALITY,
  MIN_PHOTO_JPEG_QUALITY,
  HEIC_HEIF_MIME_TYPES,
  HEIC_HEIF_FILE_PATTERN,
} from "./constants";

export function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  }

  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)}KB`;
  }

  return `${bytes}B`;
}

export function buildPhotoTooLargeMessage(
  size: number,
  limitLabel = MAX_PHOTO_FILE_SIZE_LABEL
) {
  return `사진 용량은 ${limitLabel} 이하만 업로드할 수 있습니다. 현재 파일은 ${formatFileSize(size)}입니다. 용량을 줄인 뒤 다시 시도해주세요.`;
}

export function buildPhotoCompressedMessage(originalSize: number, compressedSize: number) {
  return `사진 용량이 커서 업로드 전에 자동으로 최적화했어요. ${formatFileSize(originalSize)} -> ${formatFileSize(compressedSize)}`;
}

export function buildPhotoConvertedMessage(originalSize: number, convertedSize: number) {
  return `HEIC/HEIF 사진을 JPG로 자동 변환했어요. ${formatFileSize(originalSize)} -> ${formatFileSize(convertedSize)}`;
}

export function buildPhotoConvertedAndCompressedMessage(
  originalSize: number,
  convertedSize: number
) {
  return `HEIC/HEIF 사진을 JPG로 변환하고 업로드 전에 자동으로 최적화했어요. ${formatFileSize(originalSize)} -> ${formatFileSize(convertedSize)}`;
}

export function replaceFileExtension(fileName: string, extension: string) {
  const dotIndex = fileName.lastIndexOf(".");
  const baseName = dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
  return `${baseName}${extension}`;
}

export function isHeicLikeFile(file: File) {
  const normalizedType = file.type.trim().toLowerCase();

  return (
    HEIC_HEIF_MIME_TYPES.has(normalizedType) ||
    HEIC_HEIF_FILE_PATTERN.test(file.name)
  );
}

export function loadImageFromFile(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("이미지 파일을 읽지 못했습니다."));
    };
    image.src = objectUrl;
  });
}

export function canvasToBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("이미지 압축 결과를 만들지 못했습니다."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

export async function renderCompressedPhoto(
  image: HTMLImageElement,
  width: number,
  height: number,
  quality: number
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("브라우저에서 이미지 압축을 처리할 수 없습니다.");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  return canvasToBlob(canvas, quality);
}

export async function loadHeic2Any() {
  const importModule = new Function(
    "moduleName",
    "return import(moduleName);"
  ) as (
    moduleName: string
  ) => Promise<{
    default?: (options: {
      blob: Blob;
      toType: string;
      quality?: number;
    }) => Promise<Blob | Blob[]>;
  }>;

  const imported = await importModule("heic2any");
  return imported.default;
}

export async function convertHeicToJpeg(file: File) {
  try {
    const heic2any = await loadHeic2Any();

    if (!heic2any) {
      throw new Error("Missing HEIC converter");
    }

    const converted = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: INITIAL_PHOTO_JPEG_QUALITY,
    });
    const convertedBlob = Array.isArray(converted) ? converted[0] : converted;

    if (!(convertedBlob instanceof Blob)) {
      throw new Error("HEIC conversion did not return a Blob.");
    }

    return new File(
      [convertedBlob],
      replaceFileExtension(file.name || "day-nammae-photo", ".jpg"),
      {
        type: "image/jpeg",
        lastModified: Date.now(),
      }
    );
  } catch {
    throw new Error(
      "HEIC/HEIF 사진을 JPG로 변환하지 못했습니다. 사진 앱에서 JPG로 저장한 뒤 다시 시도해주세요."
    );
  }
}

export async function compressPhotoForUpload(
  file: File,
  options: {
    maxFileSizeBytes?: number;
    maxFileSizeLabel?: string;
    maxDimension?: number;
  } = {}
) {
  if (typeof window === "undefined") {
    return {
      file,
      wasCompressed: false,
      wasConverted: false,
      originalSize: file.size,
      preparedSize: file.size,
    };
  }

  const maxFileSizeBytes = options.maxFileSizeBytes ?? MAX_PHOTO_FILE_SIZE_BYTES;
  const maxFileSizeLabel = options.maxFileSizeLabel ?? MAX_PHOTO_FILE_SIZE_LABEL;
  const maxDimension = options.maxDimension ?? MAX_PHOTO_DIMENSION;
  const originalSize = file.size;
  const workingFile = isHeicLikeFile(file) ? await convertHeicToJpeg(file) : file;
  const image = await loadImageFromFile(workingFile);
  let width = image.naturalWidth;
  let height = image.naturalHeight;
  const longestEdge = Math.max(width, height);
  const needsResize = longestEdge > maxDimension;

  if (!needsResize && workingFile.size <= maxFileSizeBytes) {
    return {
      file: workingFile,
      wasCompressed: false,
      wasConverted: workingFile !== file,
      originalSize,
      preparedSize: workingFile.size,
    };
  }

  if (needsResize) {
    const scale = maxDimension / longestEdge;
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }

  let quality = INITIAL_PHOTO_JPEG_QUALITY;
  let blob = await renderCompressedPhoto(image, width, height, quality);

  while (blob.size > maxFileSizeBytes) {
    if (quality > MIN_PHOTO_JPEG_QUALITY) {
      quality = Math.max(MIN_PHOTO_JPEG_QUALITY, quality - 0.08);
    } else {
      width = Math.max(1, Math.round(width * 0.85));
      height = Math.max(1, Math.round(height * 0.85));
      quality = INITIAL_PHOTO_JPEG_QUALITY;
    }

    const nextBlob = await renderCompressedPhoto(image, width, height, quality);
    if (nextBlob.size >= blob.size && quality === MIN_PHOTO_JPEG_QUALITY) {
      break;
    }
    blob = nextBlob;
  }

  if (blob.size > maxFileSizeBytes) {
    throw new Error(
      buildPhotoTooLargeMessage(blob.size, maxFileSizeLabel)
    );
  }

  const compressedFile = new File(
    [blob],
    replaceFileExtension(workingFile.name || "day-nammae-photo", ".jpg"),
    {
      type: "image/jpeg",
      lastModified: Date.now(),
    }
  );

  return {
    file: compressedFile,
    wasCompressed: true,
    wasConverted: workingFile !== file,
    originalSize,
    preparedSize: compressedFile.size,
  };
}

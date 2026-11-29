import { ChangeEvent, type Dispatch, type SetStateAction } from "react";
import { DayNammeFormValues } from "@/features/day-nammae/types";
import {
  IN_APP_BROWSER_UPLOAD_MAX_FILE_SIZE_BYTES,
  IN_APP_BROWSER_UPLOAD_MAX_FILE_SIZE_LABEL,
  IN_APP_BROWSER_MAX_PHOTO_DIMENSION,
} from "../lib/constants";
import { getInAppBrowserLabel } from "../lib/in-app-browser";
import {
  buildPhotoTooLargeMessage,
  buildPhotoCompressedMessage,
  buildPhotoConvertedMessage,
  buildPhotoConvertedAndCompressedMessage,
  compressPhotoForUpload,
} from "../lib/photo";

export interface PhotoChangeHandlerParams {
  setPhotoNotice: Dispatch<SetStateAction<string>>;
  setFormError: Dispatch<SetStateAction<string>>;
  setFormValues: Dispatch<SetStateAction<DayNammeFormValues>>;
  setIsOptimizingPhoto: Dispatch<SetStateAction<boolean>>;
  inAppBrowserName: string;
}

// Plain closure factory (no React hooks inside); call it once per render.
export function usePhotoChangeHandler(params: PhotoChangeHandlerParams) {
  const {
    setPhotoNotice,
    setFormError,
    setFormValues,
    setIsOptimizingPhoto,
    inAppBrowserName,
  } = params;
  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    if (file && !file.type.startsWith("image/")) {
      setPhotoNotice("");
      setFormError("사진은 이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    if (!file) {
      setFormValues((current) => ({ ...current, photo: null }));
      setPhotoNotice("");
      setFormError("");
      return;
    }

    setIsOptimizingPhoto(true);
    setPhotoNotice("");
    setFormError("");

    const photoUploadOptions = inAppBrowserName
      ? {
          maxFileSizeBytes: IN_APP_BROWSER_UPLOAD_MAX_FILE_SIZE_BYTES,
          maxFileSizeLabel: IN_APP_BROWSER_UPLOAD_MAX_FILE_SIZE_LABEL,
          maxDimension: IN_APP_BROWSER_MAX_PHOTO_DIMENSION,
        }
      : undefined;

    compressPhotoForUpload(file, photoUploadOptions)
      .then(({ file: nextFile, wasCompressed, wasConverted, originalSize, preparedSize }) => {
        setFormValues((current) => ({ ...current, photo: nextFile }));
        const nextNotice = wasConverted
          ? wasCompressed
            ? buildPhotoConvertedAndCompressedMessage(originalSize, preparedSize)
            : buildPhotoConvertedMessage(originalSize, preparedSize)
          : wasCompressed
            ? buildPhotoCompressedMessage(originalSize, preparedSize)
            : "";

        setPhotoNotice(
          inAppBrowserName && nextNotice
            ? `${nextNotice} ${getInAppBrowserLabel(inAppBrowserName)} 앱 내 브라우저에서도 업로드가 되도록 조금 더 가볍게 준비했어요.`
            : nextNotice
        );
      })
      .catch((error) => {
        setFormValues((current) => ({ ...current, photo: null }));
        setPhotoNotice("");
        setFormError(
          error instanceof Error
            ? error.message
            : buildPhotoTooLargeMessage(file.size)
        );
        event.target.value = "";
      })
      .finally(() => {
        setIsOptimizingPhoto(false);
      });
  };

  return handlePhotoChange;
}

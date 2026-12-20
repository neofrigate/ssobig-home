// Mutable per-request state shared by the submit stages and the common error
// handler (previously `let` variables inside POST).
export type DayNammaeSubmitState = {
  uploadedPath: string;
  uploadMayBeCommitted: boolean;
  uuid: string;
  currentStage: string;
  maskedPhone: string;
  clientRequestId: string;
  photoContext: Record<string, unknown>;
  debugClientContext: Record<string, unknown> | null;
  storageUploadContext: Record<string, unknown>;
  storageUploadErrorContext: Record<string, unknown> | null;
  storageUploadErrorSummary: Record<string, unknown> | null;
  storageHttpErrorContext: Record<string, unknown> | null;
  storageUploadMs: number | null;
  edgeRequestMs: number | null;
  edgeStatus: number | null;
  edgeContentType: string;
  edgeResponseSummary: Record<string, unknown> | null;
  // Edge-provided text kept out of the thrown Error (and Sentry); only used
  // for the existing safe-client-message check.
  edgeClientMessage: string;
};

export type DayNammaeSubmitContext = {
  request: Request;
  requestId: string;
  apiStartedAt: number;
  serviceRoleKey: string;
  storageBucket: string;
  state: DayNammaeSubmitState;
};

export function createSubmitState(): DayNammaeSubmitState {
  return {
    uploadedPath: "",
    uploadMayBeCommitted: false,
    uuid: "",
    currentStage: "submit:start",
    maskedPhone: "",
    clientRequestId: "",
    photoContext: {},
    debugClientContext: null,
    storageUploadContext: {},
    storageUploadErrorContext: null,
    storageUploadErrorSummary: null,
    storageHttpErrorContext: null,
    storageUploadMs: null,
    edgeRequestMs: null,
    edgeStatus: null,
    edgeContentType: "",
    edgeResponseSummary: null,
    edgeClientMessage: "",
  };
}

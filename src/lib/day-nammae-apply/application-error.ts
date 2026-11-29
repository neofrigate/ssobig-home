import type { DayNammaeApplicationErrorCode } from "@/features/day-nammae/applicationCutoff";

export class DayNammaeApplicationError extends Error {
  code: DayNammaeApplicationErrorCode;
  status: 400 | 409;

  constructor(
    code: DayNammaeApplicationErrorCode,
    message: string,
    status: 400 | 409,
  ) {
    super(message);
    this.name = "DayNammaeApplicationError";
    this.code = code;
    this.status = status;
  }
}

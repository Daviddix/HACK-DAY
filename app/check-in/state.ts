export type CheckInState =
  | { status: "idle" | "recorded" | "duplicate" | "unavailable" }
  | { status: "invalid"; errors: { fullName?: string[]; matricNumber?: string[] } };

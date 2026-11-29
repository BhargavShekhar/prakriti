import { request } from "../../../lib/api";
import type { CheckInState, CheckInSubmission } from "../types";

export const getCheckIn = () => request<CheckInState>({ url: "/api/check-in" });

export const submitCheckIn = (payload: CheckInSubmission) =>
    request<{ id: string; submittedAt: string }>({
        method: "POST",
        url: "/api/check-in",
        data: payload,
    });
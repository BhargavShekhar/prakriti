export interface CheckInQuestion {
    id: string;
    text: string;
    options: { id: string; text: string }[];
}

export interface CheckInState {
    wave: string;
    status: "PENDING" | "DONE";
    submittedAt: string | null;
    questions: CheckInQuestion[];
}

export interface CheckInSubmission {
    answers: { questionId: string; optionId: string }[];
    closeness: number;
}
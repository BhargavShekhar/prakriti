import type { Category } from "../observe/types";

export interface ObservationCell {
    lat: number;
    lng: number;
    count: number;
    byCategory: Partial<Record<Category, number>>;
}

export interface QuizCell {
    lat: number;
    lng: number;
    count: number;
}

export interface MapData {
    observations: ObservationCell[];
    quizzes: QuizCell[];
}
export type PhotoType = "WHOLE" | "CLOSE_UP" | "HABITAT";

export interface Observation {
    id: string;
    category?: string | null;
    photoType: PhotoType;
    nameGuess: string | null;
    spot: string | null;
    elevationM: number | null;
    waterLevel: string | null;
    wonder: string | null;
    createdAt: string;
    imageUrl: string;
    pack: { slug: string; name: string };
}

export type Category = "PLANT" | "FUNGI" | "BIRD" | "ANIMAL" | "OTHER";

export interface CreateObservationInput {
    packSlug: string;
    photoType: PhotoType;
    category: Category;
    photo: File;
    nameGuess: string;
    spot: string;
    elevationM: number | null;
    waterLevel: string;
    wonder: string;
    lat: number | null;
    lng: number | null;
    accuracy: number | null;
}

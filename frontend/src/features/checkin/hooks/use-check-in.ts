import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { querykey } from "../../../lib/query-key";
import { getCheckIn, submitCheckIn } from "../services/checkin.services";

export const useCheckIn = () =>
    useQuery({ queryKey: querykey.checkIn.all, queryFn: getCheckIn });

export function useSubmitCheckIn() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: submitCheckIn,
        onSuccess: () => qc.invalidateQueries({ queryKey: querykey.checkIn.all }),
    });
}
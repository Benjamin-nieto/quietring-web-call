import axios from "axios";
import type { MemberRequest, MemberResponse } from "../types/member";

const API_URL = 'http://localhost:8080';
export const getMember = async (
    data: MemberRequest
): Promise<MemberResponse> => {
    try {
        const response = await axios.post<MemberResponse>(API_URL + "/member", data, {
            headers: {
                'Content-Type': 'application/json',
            },
        });
        return response.data;
    } catch (error) {
    throw [{ codError: '500', descError: 'Error inesperado' }];
    }
}
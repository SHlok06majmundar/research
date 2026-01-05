import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, ResearchParticipant } from '../../shared/models/models';

@Injectable({
    providedIn: 'root'
})
export class ResearchParticipantService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    getParticipantsByProgram(programId: number): Observable<ApiResponse<ResearchParticipant[]>> {
        return this.http.get<ApiResponse<ResearchParticipant[]>>(
            `${this.apiUrl}/programs/${programId}/participants`
        );
    }

    getParticipantById(id: number): Observable<ApiResponse<ResearchParticipant>> {
        return this.http.get<ApiResponse<ResearchParticipant>>(
            `${this.apiUrl}/participants/${id}`
        );
    }

    createParticipant(programId: number, participant: ResearchParticipant): Observable<ApiResponse<ResearchParticipant>> {
        return this.http.post<ApiResponse<ResearchParticipant>>(
            `${this.apiUrl}/programs/${programId}/participants`,
            participant
        );
    }

    updateParticipant(id: number, participant: ResearchParticipant): Observable<ApiResponse<ResearchParticipant>> {
        return this.http.put<ApiResponse<ResearchParticipant>>(
            `${this.apiUrl}/participants/${id}`,
            participant
        );
    }

    deleteParticipant(id: number): Observable<ApiResponse<void>> {
        return this.http.delete<ApiResponse<void>>(
            `${this.apiUrl}/participants/${id}`
        );
    }

    searchParticipants(programId: number, keyword: string): Observable<ApiResponse<ResearchParticipant[]>> {
        return this.http.get<ApiResponse<ResearchParticipant[]>>(
            `${this.apiUrl}/programs/${programId}/participants/search?keyword=${keyword}`
        );
    }
}

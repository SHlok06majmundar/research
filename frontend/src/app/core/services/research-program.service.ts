import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, ResearchProgram } from '../../shared/models/models';

@Injectable({
    providedIn: 'root'
})
export class ResearchProgramService {
    private apiUrl = `${environment.apiUrl}/programs`;

    constructor(private http: HttpClient) { }

    getAllPrograms(): Observable<ApiResponse<ResearchProgram[]>> {
        return this.http.get<ApiResponse<ResearchProgram[]>>(this.apiUrl);
    }

    getProgramById(id: number): Observable<ApiResponse<ResearchProgram>> {
        return this.http.get<ApiResponse<ResearchProgram>>(`${this.apiUrl}/${id}`);
    }

    createProgram(program: ResearchProgram, file?: File): Observable<ApiResponse<ResearchProgram>> {
        const formData = new FormData();
        formData.append('title', program.title);
        if (program.description) formData.append('description', program.description);
        if (program.startDate) formData.append('startDate', program.startDate);
        if (program.endDate) formData.append('endDate', program.endDate);
        if (program.budget) formData.append('budget', program.budget.toString());
        if (program.status) formData.append('status', program.status);
        if (file) formData.append('file', file);

        return this.http.post<ApiResponse<ResearchProgram>>(this.apiUrl, formData);
    }

    updateProgram(id: number, program: ResearchProgram, file?: File): Observable<ApiResponse<ResearchProgram>> {
        const formData = new FormData();
        formData.append('title', program.title);
        if (program.description) formData.append('description', program.description);
        if (program.startDate) formData.append('startDate', program.startDate);
        if (program.endDate) formData.append('endDate', program.endDate);
        if (program.budget) formData.append('budget', program.budget.toString());
        if (program.status) formData.append('status', program.status);
        if (file) formData.append('file', file);

        return this.http.put<ApiResponse<ResearchProgram>>(`${this.apiUrl}/${id}`, formData);
    }

    deleteProgram(id: number): Observable<ApiResponse<void>> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
    }

    downloadAttachment(id: number): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${id}/attachment`, { responseType: 'blob' });
    }

    searchPrograms(keyword: string): Observable<ApiResponse<ResearchProgram[]>> {
        return this.http.get<ApiResponse<ResearchProgram[]>>(`${this.apiUrl}/search?keyword=${keyword}`);
    }
}

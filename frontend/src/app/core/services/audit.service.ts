import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuditLog } from '../../shared/models/models';

@Injectable({
    providedIn: 'root'
})
export class AuditService {
    private apiUrl = `${environment.auditApiUrl}/audit`;

    constructor(private http: HttpClient) { }

    getAllAuditLogs(): Observable<ApiResponse<AuditLog[]>> {
        return this.http.get<ApiResponse<AuditLog[]>>(this.apiUrl);
    }

    getAuditLogById(id: number): Observable<ApiResponse<AuditLog>> {
        return this.http.get<ApiResponse<AuditLog>>(`${this.apiUrl}/${id}`);
    }

    getAuditLogsByEntityType(entityType: string): Observable<ApiResponse<AuditLog[]>> {
        return this.http.get<ApiResponse<AuditLog[]>>(`${this.apiUrl}/entity-type/${entityType}`);
    }

    getAuditLogsByDeletedBy(deletedBy: string): Observable<ApiResponse<AuditLog[]>> {
        return this.http.get<ApiResponse<AuditLog[]>>(`${this.apiUrl}/deleted-by/${deletedBy}`);
    }

    searchAuditLogs(keyword: string): Observable<ApiResponse<AuditLog[]>> {
        return this.http.get<ApiResponse<AuditLog[]>>(`${this.apiUrl}/search?keyword=${keyword}`);
    }
}

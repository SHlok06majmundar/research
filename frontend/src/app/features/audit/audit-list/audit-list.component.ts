import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuditService } from '../../../core/services/audit.service';
import { AuthService } from '../../../core/services/auth.service';
import { AuditLog } from '../../../shared/models/models';

@Component({
    selector: 'app-audit-list',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    template: `
    <div class="page-container">
      <header class="page-header">
        <div class="header-content">
          <div class="logo-section">
            <div class="logo">🔬</div>
            <h1>Research Management</h1>
          </div>
          <nav class="nav-links">
            <a routerLink="/dashboard" class="nav-link">Dashboard</a>
            <a routerLink="/programs" class="nav-link">Programs</a>
            <a routerLink="/audit" class="nav-link active">Audit Logs</a>
          </nav>
          <div class="user-section">
            <span class="username">{{ currentUser?.username }}</span>
            <button class="btn-logout" (click)="logout()">Logout</button>
          </div>
        </div>
      </header>

      <main class="page-content">
        <div class="page-title-section">
          <div>
            <h2>Audit Logs</h2>
            <p>Track all deleted records for compliance and recovery</p>
          </div>
        </div>

        <div class="filter-section">
          <div class="filter-tabs">
            <button 
              class="filter-tab" 
              [class.active]="entityTypeFilter === ''"
              (click)="filterByType('')">
              All
            </button>
            <button 
              class="filter-tab" 
              [class.active]="entityTypeFilter === 'RESEARCH_PROGRAM'"
              (click)="filterByType('RESEARCH_PROGRAM')">
              Programs
            </button>
            <button 
              class="filter-tab" 
              [class.active]="entityTypeFilter === 'RESEARCH_PARTICIPANT'"
              (click)="filterByType('RESEARCH_PARTICIPANT')">
              Participants
            </button>
          </div>
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input 
              type="text" 
              [(ngModel)]="searchTerm"
              (input)="onSearch()"
              placeholder="Search audit logs..."
              class="search-input"
            >
          </div>
        </div>

        <div class="loading-state" *ngIf="loading">
          <div class="spinner"></div>
          <p>Loading audit logs...</p>
        </div>

        <div class="empty-state" *ngIf="!loading && filteredAuditLogs.length === 0">
          <div class="empty-icon">📜</div>
          <h3>No Audit Logs Found</h3>
          <p>Deleted records will appear here for tracking and compliance</p>
        </div>

        <div class="audit-list" *ngIf="!loading && filteredAuditLogs.length > 0">
          <div class="audit-card" *ngFor="let log of filteredAuditLogs">
            <div class="audit-header">
              <div class="audit-type">
                <span class="type-icon" [ngClass]="log.entityType === 'RESEARCH_PROGRAM' ? 'program' : 'participant'">
                  {{ log.entityType === 'RESEARCH_PROGRAM' ? '📊' : '👤' }}
                </span>
                <span class="type-label">{{ formatEntityType(log.entityType) }}</span>
              </div>
              <div class="audit-meta">
                <span class="audit-id">ID: {{ log.entityId }}</span>
                <span class="audit-date">{{ formatDate(log.deletedAt) }}</span>
              </div>
            </div>
            
            <div class="audit-body">
              <div class="deleted-by">
                <span class="label">Deleted by:</span>
                <span class="value">{{ log.deletedBy }}</span>
              </div>
              <div class="entity-data" *ngIf="log.entityData">
                <span class="label">Record Data:</span>
                <div class="data-preview" [class.expanded]="expandedLogs.includes(log.id)">
                  <pre>{{ formatEntityData(log.entityData) }}</pre>
                </div>
                <button class="btn-expand" (click)="toggleExpand(log)">
                  {{ expandedLogs.includes(log.id) ? 'Show Less' : 'Show More' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
    styles: [`
    .page-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%);
    }

    .page-header {
      background: rgba(255, 255, 255, 0.03);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      padding: 16px 32px;
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(10px);
    }

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1400px;
      margin: 0 auto;
    }

    .logo-section { display: flex; align-items: center; gap: 12px; }
    .logo { font-size: 28px; }
    .logo-section h1 { color: #fff; font-size: 20px; font-weight: 700; margin: 0; }
    .nav-links { display: flex; gap: 8px; }
    .nav-link { color: rgba(255, 255, 255, 0.7); text-decoration: none; padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 500; transition: all 0.3s ease; }
    .nav-link:hover, .nav-link.active { color: #fff; background: rgba(102, 126, 234, 0.2); }
    .user-section { display: flex; align-items: center; gap: 16px; }
    .username { color: rgba(255, 255, 255, 0.8); font-size: 14px; }
    .btn-logout { background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; }

    .page-content { max-width: 1000px; margin: 0 auto; padding: 32px; }

    .page-title-section { margin-bottom: 24px; }
    .page-title-section h2 { color: #fff; font-size: 28px; font-weight: 700; margin: 0 0 4px; }
    .page-title-section p { color: rgba(255, 255, 255, 0.6); margin: 0; }

    .filter-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; gap: 16px; flex-wrap: wrap; }

    .filter-tabs { display: flex; gap: 8px; background: rgba(255, 255, 255, 0.05); padding: 4px; border-radius: 12px; }
    .filter-tab { background: transparent; border: none; color: rgba(255, 255, 255, 0.6); padding: 10px 20px; border-radius: 8px; cursor: pointer; font-size: 14px; transition: all 0.3s ease; }
    .filter-tab:hover { color: #fff; }
    .filter-tab.active { background: rgba(102, 126, 234, 0.3); color: #fff; }

    .search-box { position: relative; flex: 1; max-width: 300px; }
    .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); font-size: 14px; }
    .search-input { width: 100%; padding: 12px 12px 12px 40px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 10px; color: #fff; font-size: 14px; box-sizing: border-box; }
    .search-input:focus { outline: none; border-color: #667eea; }
    .search-input::placeholder { color: rgba(255, 255, 255, 0.4); }

    .loading-state, .empty-state { text-align: center; padding: 80px 20px; }
    .spinner { width: 48px; height: 48px; border: 3px solid rgba(255, 255, 255, 0.1); border-top-color: #667eea; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 16px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-icon { font-size: 64px; margin-bottom: 16px; }
    .empty-state h3 { color: #fff; font-size: 20px; margin: 0 0 8px; }
    .empty-state p { color: rgba(255, 255, 255, 0.6); margin: 0; }

    .audit-list { display: flex; flex-direction: column; gap: 16px; }

    .audit-card { background: rgba(255, 255, 255, 0.05); border-radius: 16px; border: 1px solid rgba(255, 255, 255, 0.1); overflow: hidden; transition: all 0.3s ease; }
    .audit-card:hover { border-color: rgba(102, 126, 234, 0.3); }

    .audit-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; background: rgba(255, 255, 255, 0.03); border-bottom: 1px solid rgba(255, 255, 255, 0.08); }

    .audit-type { display: flex; align-items: center; gap: 10px; }
    .type-icon { font-size: 20px; width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
    .type-icon.program { background: rgba(102, 126, 234, 0.2); }
    .type-icon.participant { background: rgba(245, 158, 11, 0.2); }
    .type-label { color: #fff; font-weight: 600; font-size: 14px; }

    .audit-meta { display: flex; gap: 16px; }
    .audit-id, .audit-date { color: rgba(255, 255, 255, 0.5); font-size: 13px; }

    .audit-body { padding: 20px; }
    .deleted-by { margin-bottom: 16px; }
    .label { color: rgba(255, 255, 255, 0.5); font-size: 12px; text-transform: uppercase; margin-right: 8px; }
    .value { color: #fff; font-size: 14px; }

    .entity-data { margin-top: 12px; }
    .data-preview { background: rgba(0, 0, 0, 0.3); border-radius: 8px; padding: 12px; margin-top: 8px; overflow: hidden; max-height: 100px; transition: max-height 0.3s ease; }
    .data-preview.expanded { max-height: none; }
    .data-preview pre { color: rgba(255, 255, 255, 0.8); font-size: 12px; margin: 0; white-space: pre-wrap; word-break: break-all; font-family: 'Monaco', 'Consolas', monospace; }

    .btn-expand { background: transparent; border: none; color: #667eea; font-size: 13px; cursor: pointer; padding: 8px 0; margin-top: 8px; }
    .btn-expand:hover { text-decoration: underline; }
  `]
})
export class AuditListComponent implements OnInit {
    auditLogs: AuditLog[] = [];
    filteredAuditLogs: AuditLog[] = [];
    currentUser: any;
    loading = false;
    searchTerm = '';
    entityTypeFilter = '';
    expandedLogs: number[] = [];

    constructor(
        private auditService: AuditService,
        private authService: AuthService,
        private router: Router
    ) {
        this.currentUser = this.authService.currentUserValue;
    }

    ngOnInit() {
        this.loadAuditLogs();
    }

    loadAuditLogs() {
        this.loading = true;
        this.auditService.getAllAuditLogs().subscribe({
            next: (response) => {
                if (response.success) {
                    this.auditLogs = response.data || [];
                    this.applyFilters();
                }
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            }
        });
    }

    filterByType(type: string) {
        this.entityTypeFilter = type;
        this.applyFilters();
    }

    onSearch() {
        this.applyFilters();
    }

    applyFilters() {
        this.filteredAuditLogs = this.auditLogs.filter(log => {
            const matchesType = !this.entityTypeFilter || log.entityType === this.entityTypeFilter;
            const matchesSearch = !this.searchTerm ||
                log.entityData.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                log.deletedBy.toLowerCase().includes(this.searchTerm.toLowerCase());
            return matchesType && matchesSearch;
        });
    }

    formatEntityType(type: string): string {
        return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    formatDate(dateStr: string): string {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleString();
    }

    formatEntityData(data: string): string {
        try {
            const parsed = JSON.parse(data);
            return JSON.stringify(parsed, null, 2);
        } catch {
            return data;
        }
    }

    toggleExpand(log: AuditLog) {
        const index = this.expandedLogs.indexOf(log.id);
        if (index > -1) {
            this.expandedLogs.splice(index, 1);
        } else {
            this.expandedLogs.push(log.id);
        }
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}

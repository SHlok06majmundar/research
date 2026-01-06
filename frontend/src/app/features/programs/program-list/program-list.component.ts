import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ResearchProgramService } from '../../../core/services/research-program.service';
import { AuthService } from '../../../core/services/auth.service';
import { ResearchProgram } from '../../../shared/models/models';

@Component({
    selector: 'app-program-list',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule],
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
            <a routerLink="/programs" class="nav-link active">Programs</a>
            <a routerLink="/audit" class="nav-link">Audit Logs</a>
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
            <h2>Research Programs</h2>
            <p>Manage all your research programs</p>
          </div>
          <a routerLink="/programs/new" class="btn-primary">
            <span>➕</span> New Program
          </a>
        </div>

        <div class="search-section">
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input 
              type="text" 
              [(ngModel)]="searchTerm"
              (input)="onSearch()"
              placeholder="Search programs..."
              class="search-input"
            >
          </div>
          <div class="filter-section">
            <select [(ngModel)]="statusFilter" (change)="applyFilter()" class="filter-select">
              <option value="">All Status</option>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        <div class="loading-state" *ngIf="loading">
          <div class="spinner"></div>
          <p>Loading programs...</p>
        </div>

        <div class="empty-state" *ngIf="!loading && filteredPrograms.length === 0">
          <div class="empty-icon">📋</div>
          <h3>No Programs Found</h3>
          <p>Create your first research program to get started</p>
          <a routerLink="/programs/new" class="btn-primary">Create Program</a>
        </div>

        <div class="programs-grid" *ngIf="!loading && filteredPrograms.length > 0">
          <div class="program-card" *ngFor="let program of filteredPrograms">
            <div class="card-header">
              <span class="status-badge" [ngClass]="program.status?.toLowerCase()">
                {{ program.status }}
              </span>
              <div class="card-actions">
                <button class="btn-icon" (click)="editProgram(program)" title="Edit">✏️</button>
                <button class="btn-icon delete" (click)="confirmDelete(program)" title="Delete">🗑️</button>
              </div>
            </div>
            <h3 class="card-title">{{ program.title }}</h3>
            <p class="card-description">{{ program.description || 'No description' }}</p>
            <div class="card-meta">
              <div class="meta-item">
                <span class="meta-label">Start Date</span>
                <span class="meta-value">{{ program.startDate || 'Not set' }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">End Date</span>
                <span class="meta-value">{{ program.endDate || 'Not set' }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Budget</span>
                <span class="meta-value">{{ program.budget ? ('$' + program.budget) : 'Not set' }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Participants</span>
                <span class="meta-value">{{ program.participantCount || 0 }}</span>
              </div>
            </div>
            <div class="card-footer">
              <span class="created-info">Created by {{ program.createdBy }}</span>
              <a [routerLink]="['/programs', program.id]" class="btn-view">View Details →</a>
            </div>
            <div class="attachment-badge" *ngIf="program.attachmentName">
              📎 {{ program.attachmentName }}
            </div>
          </div>
        </div>
      </main>

      <div class="modal-overlay" *ngIf="showDeleteModal" (click)="!deleting && (showDeleteModal = false)">
        <div class="modal" (click)="$event.stopPropagation()">
          <h3>Delete Program</h3>
          <p>Are you sure you want to delete "{{ programToDelete?.title }}"? This action cannot be undone.</p>
          <div class="modal-actions">
            <button class="btn-secondary" (click)="showDeleteModal = false" [disabled]="deleting">Cancel</button>
            <button class="btn-danger" (click)="deleteProgram()" [disabled]="deleting">
              {{ deleting ? 'Deleting...' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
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

    .logo-section {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo { font-size: 28px; }

    .logo-section h1 {
      color: #fff;
      font-size: 20px;
      font-weight: 700;
      margin: 0;
    }

    .nav-links { display: flex; gap: 8px; }

    .nav-link {
      color: rgba(255, 255, 255, 0.7);
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .nav-link:hover, .nav-link.active {
      color: #fff;
      background: rgba(102, 126, 234, 0.2);
    }

    .user-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .username {
      color: rgba(255, 255, 255, 0.8);
      font-size: 14px;
    }

    .btn-logout {
      background: rgba(239, 68, 68, 0.2);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.3);
      padding: 8px 16px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .btn-logout:hover {
      background: rgba(239, 68, 68, 0.3);
    }

    .page-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 32px;
    }

    .page-title-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .page-title-section h2 {
      color: #fff;
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 4px;
    }

    .page-title-section p {
      color: rgba(255, 255, 255, 0.6);
      margin: 0;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      padding: 12px 24px;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
    }

    .search-section {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
    }

    .search-box {
      flex: 1;
      position: relative;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 16px;
    }

    .search-input {
      width: 100%;
      padding: 14px 16px 14px 48px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      color: #fff;
      font-size: 14px;
      box-sizing: border-box;
    }

    .search-input:focus {
      outline: none;
      border-color: #667eea;
    }

    .search-input::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }

    .filter-select {
      padding: 14px 24px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      color: #fff;
      font-size: 14px;
      cursor: pointer;
    }

    .filter-select option {
      background: #1a1a2e;
      color: #fff;
    }

    .loading-state, .empty-state {
      text-align: center;
      padding: 80px 20px;
    }

    .spinner {
      width: 48px;
      height: 48px;
      border: 3px solid rgba(255, 255, 255, 0.1);
      border-top-color: #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 16px;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .empty-icon {
      font-size: 64px;
      margin-bottom: 16px;
    }

    .empty-state h3 {
      color: #fff;
      font-size: 20px;
      margin: 0 0 8px;
    }

    .empty-state p {
      color: rgba(255, 255, 255, 0.6);
      margin: 0 0 24px;
    }

    .programs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 24px;
    }

    .program-card {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
      position: relative;
    }

    .program-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      border-color: rgba(102, 126, 234, 0.3);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-badge.draft { background: rgba(139, 92, 246, 0.2); color: #8b5cf6; }
    .status-badge.active { background: rgba(16, 185, 129, 0.2); color: #10b981; }
    .status-badge.completed { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
    .status-badge.suspended { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
    .status-badge.cancelled { background: rgba(239, 68, 68, 0.2); color: #ef4444; }

    .card-actions {
      display: flex;
      gap: 8px;
    }

    .btn-icon {
      background: rgba(255, 255, 255, 0.1);
      border: none;
      border-radius: 8px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .btn-icon:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .btn-icon.delete:hover {
      background: rgba(239, 68, 68, 0.3);
    }

    .card-title {
      color: #fff;
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 8px;
    }

    .card-description {
      color: rgba(255, 255, 255, 0.6);
      font-size: 14px;
      margin: 0 0 16px;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-meta {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      margin-bottom: 16px;
    }

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .meta-label {
      color: rgba(255, 255, 255, 0.5);
      font-size: 12px;
    }

    .meta-value {
      color: #fff;
      font-size: 14px;
      font-weight: 500;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .created-info {
      color: rgba(255, 255, 255, 0.5);
      font-size: 12px;
    }

    .btn-view {
      color: #667eea;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .btn-view:hover {
      color: #8b9eff;
    }

    .attachment-badge {
      margin-top: 12px;
      padding: 8px 12px;
      background: rgba(102, 126, 234, 0.1);
      border-radius: 8px;
      font-size: 12px;
      color: #667eea;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: #1a1a2e;
      border-radius: 16px;
      padding: 32px;
      max-width: 400px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .modal h3 {
      color: #fff;
      margin: 0 0 16px;
    }

    .modal p {
      color: rgba(255, 255, 255, 0.7);
      margin: 0 0 24px;
    }

    .modal-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-secondary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-danger {
      background: #ef4444;
      color: #fff;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-danger:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    }
  `]
})
export class ProgramListComponent implements OnInit {
    programs: ResearchProgram[] = [];
    filteredPrograms: ResearchProgram[] = [];
    currentUser: any;
    loading = false;
    deleting = false;
    searchTerm = '';
    statusFilter = '';
    showDeleteModal = false;
    programToDelete: ResearchProgram | null = null;

    constructor(
        private programService: ResearchProgramService,
        private authService: AuthService,
        private router: Router
    ) {
        this.currentUser = this.authService.currentUserValue;
    }

    ngOnInit() {
        this.loadPrograms();
    }

    loadPrograms() {
        this.loading = true;
        this.programService.getAllPrograms().subscribe({
            next: (response) => {
                if (response.success) {
                    this.programs = response.data || [];
                    this.applyFilter();
                }
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            }
        });
    }

    onSearch() {
        this.applyFilter();
    }

    applyFilter() {
        this.filteredPrograms = this.programs.filter(p => {
            const matchesSearch = !this.searchTerm ||
                p.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                (p.description && p.description.toLowerCase().includes(this.searchTerm.toLowerCase()));
            const matchesStatus = !this.statusFilter || p.status === this.statusFilter;
            return matchesSearch && matchesStatus;
        });
    }

    editProgram(program: ResearchProgram) {
        this.router.navigate(['/programs', program.id, 'edit']);
    }

    confirmDelete(program: ResearchProgram) {
        this.programToDelete = program;
        this.showDeleteModal = true;
    }

    deleteProgram() {
        if (!this.programToDelete?.id || this.deleting) return;

        this.deleting = true;
        this.programService.deleteProgram(this.programToDelete.id).subscribe({
            next: (response) => {
                if (response.success) {
                    this.loadPrograms();
                }
                this.showDeleteModal = false;
                this.programToDelete = null;
                this.deleting = false;
            },
            error: () => {
                this.showDeleteModal = false;
                this.deleting = false;
            }
        });
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}

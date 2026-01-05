import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ResearchProgramService } from '../../core/services/research-program.service';
import { AuthService } from '../../core/services/auth.service';
import { ResearchProgram } from '../../shared/models/models';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="dashboard">
      <header class="dashboard-header">
        <div class="header-content">
          <div class="logo-section">
            <div class="logo">🔬</div>
            <h1>Research Management</h1>
          </div>
          <nav class="nav-links">
            <a routerLink="/dashboard" class="nav-link active">Dashboard</a>
            <a routerLink="/programs" class="nav-link">Programs</a>
            <a routerLink="/audit" class="nav-link">Audit Logs</a>
          </nav>
          <div class="user-section">
            <span class="username">{{ currentUser?.username }}</span>
            <button class="btn-logout" (click)="logout()">Logout</button>
          </div>
        </div>
      </header>

      <main class="dashboard-content">
        <div class="welcome-section">
          <h2>Welcome back, {{ currentUser?.username }}!</h2>
          <p>Manage your research programs and participants</p>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon programs">📊</div>
            <div class="stat-info">
              <span class="stat-value">{{ programs.length }}</span>
              <span class="stat-label">Total Programs</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon active">✅</div>
            <div class="stat-info">
              <span class="stat-value">{{ activePrograms }}</span>
              <span class="stat-label">Active Programs</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon participants">👥</div>
            <div class="stat-info">
              <span class="stat-value">{{ totalParticipants }}</span>
              <span class="stat-label">Total Participants</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon draft">📝</div>
            <div class="stat-info">
              <span class="stat-value">{{ draftPrograms }}</span>
              <span class="stat-label">Draft Programs</span>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <h3>Quick Actions</h3>
          <div class="actions-grid">
            <a routerLink="/programs/new" class="action-card">
              <span class="action-icon">➕</span>
              <span class="action-text">Create Program</span>
            </a>
            <a routerLink="/programs" class="action-card">
              <span class="action-icon">📋</span>
              <span class="action-text">View Programs</span>
            </a>
            <a routerLink="/audit" class="action-card">
              <span class="action-icon">📜</span>
              <span class="action-text">Audit Logs</span>
            </a>
          </div>
        </div>

        <div class="recent-programs" *ngIf="programs.length > 0">
          <h3>Recent Programs</h3>
          <div class="programs-table">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>Participants</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let program of programs.slice(0, 5)">
                  <td>{{ program.title }}</td>
                  <td>
                    <span class="status-badge" [ngClass]="program.status?.toLowerCase()">
                      {{ program.status }}
                    </span>
                  </td>
                  <td>{{ program.startDate || 'Not set' }}</td>
                  <td>{{ program.participantCount || 0 }}</td>
                  <td>
                    <a [routerLink]="['/programs', program.id]" class="btn-view">View</a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  `,
    styles: [`
    .dashboard {
      min-height: 100vh;
      background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%);
    }

    .dashboard-header {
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

    .logo {
      font-size: 28px;
    }

    .logo-section h1 {
      color: #fff;
      font-size: 20px;
      font-weight: 700;
      margin: 0;
    }

    .nav-links {
      display: flex;
      gap: 8px;
    }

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

    .dashboard-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 32px;
    }

    .welcome-section {
      margin-bottom: 32px;
    }

    .welcome-section h2 {
      color: #fff;
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 8px;
    }

    .welcome-section p {
      color: rgba(255, 255, 255, 0.6);
      margin: 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .stat-card {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
    }

    .stat-icon.programs { background: rgba(102, 126, 234, 0.2); }
    .stat-icon.active { background: rgba(16, 185, 129, 0.2); }
    .stat-icon.participants { background: rgba(245, 158, 11, 0.2); }
    .stat-icon.draft { background: rgba(139, 92, 246, 0.2); }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      color: #fff;
      font-size: 32px;
      font-weight: 700;
    }

    .stat-label {
      color: rgba(255, 255, 255, 0.6);
      font-size: 14px;
    }

    .quick-actions {
      margin-bottom: 32px;
    }

    .quick-actions h3, .recent-programs h3 {
      color: #fff;
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 16px;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }

    .action-card {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }

    .action-card:hover {
      background: rgba(102, 126, 234, 0.15);
      border-color: rgba(102, 126, 234, 0.3);
      transform: translateY(-2px);
    }

    .action-icon {
      font-size: 32px;
    }

    .action-text {
      color: #fff;
      font-size: 14px;
      font-weight: 500;
    }

    .programs-table {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th, td {
      padding: 16px;
      text-align: left;
    }

    th {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.8);
      font-size: 14px;
      font-weight: 600;
    }

    td {
      color: rgba(255, 255, 255, 0.9);
      font-size: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    tr:hover td {
      background: rgba(255, 255, 255, 0.03);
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

    .btn-view {
      background: rgba(102, 126, 234, 0.2);
      color: #667eea;
      padding: 6px 12px;
      border-radius: 6px;
      text-decoration: none;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .btn-view:hover {
      background: rgba(102, 126, 234, 0.3);
    }
  `]
})
export class DashboardComponent implements OnInit {
    programs: ResearchProgram[] = [];
    currentUser: any;
    loading = false;

    get activePrograms(): number {
        return this.programs.filter(p => p.status === 'ACTIVE').length;
    }

    get draftPrograms(): number {
        return this.programs.filter(p => p.status === 'DRAFT').length;
    }

    get totalParticipants(): number {
        return this.programs.reduce((sum, p) => sum + (p.participantCount || 0), 0);
    }

    constructor(
        private programService: ResearchProgramService,
        private authService: AuthService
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
                }
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            }
        });
    }

    logout() {
        this.authService.logout();
        window.location.href = '/login';
    }
}

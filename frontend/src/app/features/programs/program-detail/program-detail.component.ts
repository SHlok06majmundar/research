import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ResearchProgramService } from '../../../core/services/research-program.service';
import { ResearchParticipantService } from '../../../core/services/research-participant.service';
import { AuthService } from '../../../core/services/auth.service';
import { ResearchProgram, ResearchParticipant } from '../../../shared/models/models';

@Component({
    selector: 'app-program-detail',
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
            <a routerLink="/programs" class="nav-link active">Programs</a>
            <a routerLink="/audit" class="nav-link">Audit Logs</a>
          </nav>
          <div class="user-section">
            <span class="username">{{ currentUser?.username }}</span>
            <button class="btn-logout" (click)="logout()">Logout</button>
          </div>
        </div>
      </header>

      <main class="page-content" *ngIf="program">
        <div class="detail-header">
          <a routerLink="/programs" class="back-link">← Back to Programs</a>
          <div class="title-row">
            <div>
              <h2>{{ program.title }}</h2>
              <span class="status-badge" [ngClass]="program.status?.toLowerCase()">{{ program.status }}</span>
            </div>
            <div class="header-actions">
              <a [routerLink]="['/programs', program.id, 'edit']" class="btn-secondary">✏️ Edit</a>
              <button class="btn-download" *ngIf="program.attachmentName" (click)="downloadAttachment()">
                📎 Download Attachment
              </button>
            </div>
          </div>
        </div>

        <div class="detail-grid">
          <div class="detail-card info-card">
            <h3>Program Details</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Description</span>
                <span class="info-value">{{ program.description || 'No description' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Start Date</span>
                <span class="info-value">{{ program.startDate || 'Not set' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">End Date</span>
                <span class="info-value">{{ program.endDate || 'Not set' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Budget</span>
                <span class="info-value">{{ program.budget ? ('$' + program.budget) : 'Not set' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Created By</span>
                <span class="info-value">{{ program.createdBy }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Created At</span>
                <span class="info-value">{{ program.createdAt }}</span>
              </div>
            </div>
          </div>

          <div class="detail-card participants-card">
            <div class="card-header">
              <h3>Participants ({{ participants.length }})</h3>
              <button class="btn-add" (click)="showAddParticipant = true">➕ Add Participant</button>
            </div>

            <div class="participants-list" *ngIf="participants.length > 0">
              <div class="participant-item" *ngFor="let participant of participants">
                <div class="participant-info">
                  <span class="participant-name">{{ participant.firstName }} {{ participant.lastName }}</span>
                  <span class="participant-email">{{ participant.email }}</span>
                  <span class="participant-number">{{ participant.participantNumber }}</span>
                </div>
                <div class="participant-status">
                  <span class="status-badge small" [ngClass]="participant.status?.toLowerCase()">
                    {{ participant.status }}
                  </span>
                </div>
                <div class="participant-actions">
                  <button class="btn-icon" (click)="editParticipant(participant)">✏️</button>
                  <button class="btn-icon delete" (click)="confirmDeleteParticipant(participant)">🗑️</button>
                </div>
              </div>
            </div>

            <div class="empty-participants" *ngIf="participants.length === 0">
              <p>No participants yet</p>
            </div>
          </div>
        </div>
      </main>

      <!-- Add/Edit Participant Modal -->
      <div class="modal-overlay" *ngIf="showAddParticipant" (click)="closeParticipantModal()">
        <div class="modal participant-modal" (click)="$event.stopPropagation()">
          <h3>{{ editingParticipant ? 'Edit Participant' : 'Add New Participant' }}</h3>
          
          <form (ngSubmit)="saveParticipant()" #participantForm="ngForm">
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">First Name *</label>
                <input type="text" id="firstName" name="firstName" [(ngModel)]="participantData.firstName" required class="form-control">
              </div>
              <div class="form-group">
                <label for="lastName">Last Name *</label>
                <input type="text" id="lastName" name="lastName" [(ngModel)]="participantData.lastName" required class="form-control">
              </div>
            </div>
            
            <div class="form-group">
              <label for="email">Email *</label>
              <input type="email" id="email" name="email" [(ngModel)]="participantData.email" required class="form-control">
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="dateOfBirth">Date of Birth</label>
                <input type="date" id="dateOfBirth" name="dateOfBirth" [(ngModel)]="participantData.dateOfBirth" class="form-control">
              </div>
              <div class="form-group">
                <label for="enrollmentDate">Enrollment Date</label>
                <input type="date" id="enrollmentDate" name="enrollmentDate" [(ngModel)]="participantData.enrollmentDate" class="form-control">
              </div>
            </div>
            
            <div class="form-group">
              <label for="status">Status</label>
              <select id="status" name="status" [(ngModel)]="participantData.status" class="form-control">
                <option value="ENROLLED">Enrolled</option>
                <option value="ACTIVE">Active</option>
                <option value="WITHDRAWN">Withdrawn</option>
                <option value="COMPLETED">Completed</option>
                <option value="EXCLUDED">Excluded</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="notes">Notes</label>
              <textarea id="notes" name="notes" [(ngModel)]="participantData.notes" class="form-control" rows="3"></textarea>
            </div>
            
            <div class="modal-actions">
              <button type="button" class="btn-secondary" (click)="closeParticipantModal()">Cancel</button>
              <button type="submit" class="btn-primary" [disabled]="participantForm.invalid || participantLoading">
                {{ participantLoading ? 'Saving...' : 'Save Participant' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Delete Participant Modal -->
      <div class="modal-overlay" *ngIf="showDeleteParticipantModal" (click)="!deletingParticipant && (showDeleteParticipantModal = false)">
        <div class="modal" (click)="$event.stopPropagation()">
          <h3>Delete Participant</h3>
          <p>Are you sure you want to delete {{ participantToDelete?.firstName }} {{ participantToDelete?.lastName }}?</p>
          <div class="modal-actions">
            <button class="btn-secondary" (click)="showDeleteParticipantModal = false" [disabled]="deletingParticipant">Cancel</button>
            <button class="btn-danger" (click)="deleteParticipant()" [disabled]="deletingParticipant">
              {{ deletingParticipant ? 'Deleting...' : 'Delete' }}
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

    .logo-section { display: flex; align-items: center; gap: 12px; }
    .logo { font-size: 28px; }
    .logo-section h1 { color: #fff; font-size: 20px; font-weight: 700; margin: 0; }
    .nav-links { display: flex; gap: 8px; }
    .nav-link { color: rgba(255, 255, 255, 0.7); text-decoration: none; padding: 8px 16px; border-radius: 8px; font-size: 14px; }
    .nav-link:hover, .nav-link.active { color: #fff; background: rgba(102, 126, 234, 0.2); }
    .user-section { display: flex; align-items: center; gap: 16px; }
    .username { color: rgba(255, 255, 255, 0.8); font-size: 14px; }
    .btn-logout { background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); padding: 8px 16px; border-radius: 8px; cursor: pointer; }

    .page-content { max-width: 1200px; margin: 0 auto; padding: 32px; }

    .detail-header { margin-bottom: 32px; }
    .back-link { color: rgba(255, 255, 255, 0.6); text-decoration: none; font-size: 14px; display: inline-block; margin-bottom: 16px; }
    .back-link:hover { color: #667eea; }

    .title-row { display: flex; justify-content: space-between; align-items: flex-start; }
    .title-row h2 { color: #fff; font-size: 28px; font-weight: 700; margin: 0 0 8px; }

    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
    .status-badge.draft { background: rgba(139, 92, 246, 0.2); color: #8b5cf6; }
    .status-badge.active { background: rgba(16, 185, 129, 0.2); color: #10b981; }
    .status-badge.completed { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
    .status-badge.suspended { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
    .status-badge.cancelled { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
    .status-badge.enrolled { background: rgba(102, 126, 234, 0.2); color: #667eea; }
    .status-badge.withdrawn { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
    .status-badge.excluded { background: rgba(107, 114, 128, 0.2); color: #6b7280; }
    .status-badge.small { font-size: 10px; padding: 2px 8px; }

    .header-actions { display: flex; gap: 12px; }
    .btn-secondary { background: rgba(255, 255, 255, 0.1); color: #fff; padding: 10px 20px; border-radius: 8px; text-decoration: none; display: flex; align-items: center; gap: 8px; border: none; cursor: pointer; }
    .btn-download { background: rgba(102, 126, 234, 0.2); color: #667eea; padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; gap: 8px; }

    .detail-grid { display: grid; grid-template-columns: 1fr; gap: 24px; }

    .detail-card { background: rgba(255, 255, 255, 0.05); border-radius: 16px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.1); }
    .detail-card h3 { color: #fff; font-size: 18px; font-weight: 600; margin: 0 0 20px; }

    .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
    .info-item { display: flex; flex-direction: column; gap: 4px; }
    .info-label { color: rgba(255, 255, 255, 0.5); font-size: 12px; text-transform: uppercase; }
    .info-value { color: #fff; font-size: 14px; }

    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .card-header h3 { margin: 0; }
    .btn-add { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 8px 16px; border-radius: 8px; border: none; cursor: pointer; font-size: 13px; display: flex; align-items: center; gap: 6px; }

    .participants-list { display: flex; flex-direction: column; gap: 12px; }
    .participant-item { display: flex; align-items: center; justify-content: space-between; padding: 16px; background: rgba(255, 255, 255, 0.03); border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.08); }
    .participant-info { display: flex; flex-direction: column; gap: 4px; }
    .participant-name { color: #fff; font-weight: 500; }
    .participant-email { color: rgba(255, 255, 255, 0.6); font-size: 13px; }
    .participant-number { color: rgba(255, 255, 255, 0.4); font-size: 12px; }
    .participant-actions { display: flex; gap: 8px; }
    .btn-icon { background: rgba(255, 255, 255, 0.1); border: none; border-radius: 6px; width: 32px; height: 32px; cursor: pointer; font-size: 14px; }
    .btn-icon:hover { background: rgba(255, 255, 255, 0.2); }
    .btn-icon.delete:hover { background: rgba(239, 68, 68, 0.3); }

    .empty-participants { text-align: center; padding: 40px; color: rgba(255, 255, 255, 0.5); }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: #1a1a2e; border-radius: 16px; padding: 32px; max-width: 500px; width: 90%; border: 1px solid rgba(255, 255, 255, 0.1); }
    .modal h3 { color: #fff; margin: 0 0 24px; }
    .modal p { color: rgba(255, 255, 255, 0.7); margin: 0 0 24px; }

    .form-group { margin-bottom: 16px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    label { display: block; color: rgba(255, 255, 255, 0.8); font-size: 13px; margin-bottom: 6px; }
    .form-control { width: 100%; padding: 12px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 8px; color: #fff; font-size: 14px; box-sizing: border-box; }
    .form-control:focus { outline: none; border-color: #667eea; }
    select.form-control option { background: #1a1a2e; color: #fff; }
    textarea.form-control { resize: vertical; }

    .modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; }
    .btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; }
    .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }
    .btn-danger { background: #ef4444; color: #fff; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 500; }
    .btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class ProgramDetailComponent implements OnInit {
    program: ResearchProgram | null = null;
    participants: ResearchParticipant[] = [];
    currentUser: any;
    programId!: number;

    showAddParticipant = false;
    showDeleteParticipantModal = false;
    editingParticipant: ResearchParticipant | null = null;
    participantToDelete: ResearchParticipant | null = null;
    participantLoading = false;
    deletingParticipant = false;

    participantData: ResearchParticipant = {
        firstName: '',
        lastName: '',
        email: '',
        status: 'ENROLLED'
    };

    constructor(
        private programService: ResearchProgramService,
        private participantService: ResearchParticipantService,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.currentUser = this.authService.currentUserValue;
    }

    ngOnInit() {
        this.programId = +this.route.snapshot.params['id'];
        this.loadProgram();
        this.loadParticipants();
    }

    loadProgram() {
        this.programService.getProgramById(this.programId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.program = response.data;
                }
            }
        });
    }

    loadParticipants() {
        this.participantService.getParticipantsByProgram(this.programId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.participants = response.data || [];
                }
            }
        });
    }

    downloadAttachment() {
        this.programService.downloadAttachment(this.programId).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = this.program?.attachmentName || 'attachment';
                a.click();
                window.URL.revokeObjectURL(url);
            }
        });
    }

    editParticipant(participant: ResearchParticipant) {
        this.editingParticipant = participant;
        this.participantData = { ...participant };
        this.showAddParticipant = true;
    }

    closeParticipantModal() {
        this.showAddParticipant = false;
        this.editingParticipant = null;
        this.participantData = { firstName: '', lastName: '', email: '', status: 'ENROLLED' };
    }

    saveParticipant() {
        this.participantLoading = true;

        const operation = this.editingParticipant?.id
            ? this.participantService.updateParticipant(this.editingParticipant.id, this.participantData)
            : this.participantService.createParticipant(this.programId, this.participantData);

        operation.subscribe({
            next: (response) => {
                if (response.success) {
                    this.loadParticipants();
                    this.closeParticipantModal();
                }
                this.participantLoading = false;
            },
            error: () => {
                this.participantLoading = false;
            }
        });
    }

    confirmDeleteParticipant(participant: ResearchParticipant) {
        this.participantToDelete = participant;
        this.showDeleteParticipantModal = true;
    }

    deleteParticipant() {
        if (!this.participantToDelete?.id || this.deletingParticipant) return;

        this.deletingParticipant = true;
        this.participantService.deleteParticipant(this.participantToDelete.id).subscribe({
            next: (response) => {
                if (response.success) {
                    this.loadParticipants();
                }
                this.showDeleteParticipantModal = false;
                this.participantToDelete = null;
                this.deletingParticipant = false;
            },
            error: () => {
                this.showDeleteParticipantModal = false;
                this.deletingParticipant = false;
            }
        });
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}

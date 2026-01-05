import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ResearchProgramService } from '../../../core/services/research-program.service';
import { AuthService } from '../../../core/services/auth.service';
import { ResearchProgram } from '../../../shared/models/models';

@Component({
    selector: 'app-program-form',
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

      <main class="page-content">
        <div class="form-container">
          <div class="form-header">
            <a routerLink="/programs" class="back-link">← Back to Programs</a>
            <h2>{{ isEditMode ? 'Edit Program' : 'Create New Program' }}</h2>
          </div>

          <form (ngSubmit)="onSubmit()" #programForm="ngForm" class="program-form">
            <div class="form-section">
              <h3>Basic Information</h3>
              
              <div class="form-group">
                <label for="title">Title *</label>
                <input 
                  type="text" 
                  id="title" 
                  name="title"
                  [(ngModel)]="program.title"
                  required
                  placeholder="Enter program title"
                  class="form-control"
                >
              </div>

              <div class="form-group">
                <label for="description">Description</label>
                <textarea 
                  id="description" 
                  name="description"
                  [(ngModel)]="program.description"
                  placeholder="Enter program description"
                  class="form-control"
                  rows="4"
                ></textarea>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="startDate">Start Date</label>
                  <input 
                    type="date" 
                    id="startDate" 
                    name="startDate"
                    [(ngModel)]="program.startDate"
                    class="form-control"
                  >
                </div>

                <div class="form-group">
                  <label for="endDate">End Date</label>
                  <input 
                    type="date" 
                    id="endDate" 
                    name="endDate"
                    [(ngModel)]="program.endDate"
                    class="form-control"
                  >
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="budget">Budget ($)</label>
                  <input 
                    type="number" 
                    id="budget" 
                    name="budget"
                    [(ngModel)]="program.budget"
                    placeholder="0.00"
                    class="form-control"
                    min="0"
                    step="0.01"
                  >
                </div>

                <div class="form-group">
                  <label for="status">Status</label>
                  <select 
                    id="status" 
                    name="status"
                    [(ngModel)]="program.status"
                    class="form-control"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="form-section">
              <h3>Attachment</h3>
              
              <div class="file-upload-area" 
                   (dragover)="onDragOver($event)" 
                   (dragleave)="onDragLeave($event)"
                   (drop)="onDrop($event)"
                   [class.dragover]="isDragOver">
                <div class="upload-content" *ngIf="!selectedFile && !program.attachmentName">
                  <span class="upload-icon">📁</span>
                  <p>Drag and drop a file here, or</p>
                  <label class="upload-btn">
                    Browse Files
                    <input type="file" (change)="onFileSelected($event)" hidden>
                  </label>
                </div>
                <div class="file-info" *ngIf="selectedFile || program.attachmentName">
                  <span class="file-icon">📎</span>
                  <span class="file-name">{{ selectedFile?.name || program.attachmentName }}</span>
                  <button type="button" class="btn-remove" (click)="removeFile()">✕</button>
                </div>
              </div>
            </div>

            <div class="error-message" *ngIf="errorMessage">
              {{ errorMessage }}
            </div>

            <div class="success-message" *ngIf="successMessage">
              {{ successMessage }}
            </div>

            <div class="form-actions">
              <a routerLink="/programs" class="btn-secondary">Cancel</a>
              <button type="submit" class="btn-primary" [disabled]="loading || programForm.invalid">
                <span *ngIf="loading" class="spinner"></span>
                {{ loading ? 'Saving...' : (isEditMode ? 'Update Program' : 'Create Program') }}
              </button>
            </div>
          </form>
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
    }

    .page-content {
      max-width: 800px;
      margin: 0 auto;
      padding: 32px;
    }

    .form-container {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 20px;
      padding: 32px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .form-header {
      margin-bottom: 32px;
    }

    .back-link {
      color: rgba(255, 255, 255, 0.6);
      text-decoration: none;
      font-size: 14px;
      display: inline-block;
      margin-bottom: 16px;
      transition: color 0.3s ease;
    }

    .back-link:hover {
      color: #667eea;
    }

    .form-header h2 {
      color: #fff;
      font-size: 24px;
      font-weight: 700;
      margin: 0;
    }

    .form-section {
      margin-bottom: 32px;
    }

    .form-section h3 {
      color: #fff;
      font-size: 16px;
      font-weight: 600;
      margin: 0 0 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    label {
      display: block;
      color: rgba(255, 255, 255, 0.8);
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 8px;
    }

    .form-control {
      width: 100%;
      padding: 14px 16px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 12px;
      color: #fff;
      font-size: 14px;
      transition: all 0.3s ease;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.2);
    }

    .form-control::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }

    textarea.form-control {
      resize: vertical;
      min-height: 100px;
    }

    select.form-control {
      cursor: pointer;
    }

    select.form-control option {
      background: #1a1a2e;
      color: #fff;
    }

    .file-upload-area {
      border: 2px dashed rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      padding: 32px;
      text-align: center;
      transition: all 0.3s ease;
    }

    .file-upload-area.dragover {
      border-color: #667eea;
      background: rgba(102, 126, 234, 0.1);
    }

    .upload-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .upload-icon {
      font-size: 48px;
      opacity: 0.6;
    }

    .upload-content p {
      color: rgba(255, 255, 255, 0.6);
      margin: 0;
    }

    .upload-btn {
      background: rgba(102, 126, 234, 0.2);
      color: #667eea;
      padding: 10px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .upload-btn:hover {
      background: rgba(102, 126, 234, 0.3);
    }

    .file-info {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }

    .file-icon {
      font-size: 24px;
    }

    .file-name {
      color: #fff;
      font-size: 14px;
    }

    .btn-remove {
      background: rgba(239, 68, 68, 0.2);
      color: #ef4444;
      border: none;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .error-message {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #ef4444;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .success-message {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: #10b981;
      padding: 12px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .form-actions {
      display: flex;
      gap: 16px;
      justify-content: flex-end;
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      padding: 14px 28px;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.15);
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      padding: 14px 28px;
      border-radius: 12px;
      font-weight: 600;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.3s ease;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
    }

    .btn-primary:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class ProgramFormComponent implements OnInit {
    program: ResearchProgram = {
        title: '',
        description: '',
        status: 'DRAFT'
    };
    selectedFile: File | null = null;
    currentUser: any;
    loading = false;
    errorMessage = '';
    successMessage = '';
    isEditMode = false;
    programId: number | null = null;
    isDragOver = false;

    constructor(
        private programService: ResearchProgramService,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.currentUser = this.authService.currentUserValue;
    }

    ngOnInit() {
        this.programId = this.route.snapshot.params['id'];
        if (this.programId) {
            this.isEditMode = true;
            this.loadProgram();
        }
    }

    loadProgram() {
        if (!this.programId) return;

        this.programService.getProgramById(this.programId).subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.program = response.data;
                }
            },
            error: (error) => {
                this.errorMessage = 'Failed to load program';
            }
        });
    }

    onFileSelected(event: any) {
        const file = event.target.files[0];
        if (file) {
            this.selectedFile = file;
        }
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
        this.isDragOver = true;
    }

    onDragLeave(event: DragEvent) {
        event.preventDefault();
        this.isDragOver = false;
    }

    onDrop(event: DragEvent) {
        event.preventDefault();
        this.isDragOver = false;
        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
            this.selectedFile = files[0];
        }
    }

    removeFile() {
        this.selectedFile = null;
        this.program.attachmentName = undefined;
        this.program.attachmentPath = undefined;
    }

    onSubmit() {
        this.loading = true;
        this.errorMessage = '';
        this.successMessage = '';

        const operation = this.isEditMode && this.programId
            ? this.programService.updateProgram(this.programId, this.program, this.selectedFile || undefined)
            : this.programService.createProgram(this.program, this.selectedFile || undefined);

        operation.subscribe({
            next: (response) => {
                if (response.success) {
                    this.successMessage = this.isEditMode ? 'Program updated successfully!' : 'Program created successfully!';
                    setTimeout(() => {
                        this.router.navigate(['/programs']);
                    }, 1000);
                } else {
                    this.errorMessage = response.message || 'Operation failed';
                }
                this.loading = false;
            },
            error: (error) => {
                this.errorMessage = error.error?.message || 'Operation failed. Please try again.';
                this.loading = false;
            }
        });
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}

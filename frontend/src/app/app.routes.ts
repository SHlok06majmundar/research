import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [AuthGuard]
    },
    {
        path: 'programs',
        canActivate: [AuthGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./features/programs/program-list/program-list.component').then(m => m.ProgramListComponent)
            },
            {
                path: 'new',
                loadComponent: () => import('./features/programs/program-form/program-form.component').then(m => m.ProgramFormComponent)
            },
            {
                path: ':id',
                loadComponent: () => import('./features/programs/program-detail/program-detail.component').then(m => m.ProgramDetailComponent)
            },
            {
                path: ':id/edit',
                loadComponent: () => import('./features/programs/program-form/program-form.component').then(m => m.ProgramFormComponent)
            }
        ]
    },
    {
        path: 'audit',
        loadComponent: () => import('./features/audit/audit-list/audit-list.component').then(m => m.AuditListComponent),
        canActivate: [AuthGuard]
    },
    { path: '**', redirectTo: '/login' }
];

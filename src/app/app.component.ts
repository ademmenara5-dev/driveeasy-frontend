import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Top Navigation Bar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm py-2">
      <div class="container-fluid">
        <a class="navbar-brand d-flex align-items-center text-white" routerLink="/dashboard">
          <i class="bi bi-car-front-fill text-primary fs-3 me-2"></i>
          <div>
            <span class="fw-bold tracking-tight">Drive<span class="text-primary">Easy</span></span>
            <small class="d-block text-muted" style="font-size: 0.65rem; margin-top: -4px;">AGENCE DE LOCATION</small>
          </div>
        </a>

        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarMain">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
            <li class="nav-item">
              <a class="nav-link px-3" routerLink="/dashboard" routerLinkActive="active fw-bold text-white">
                <i class="bi bi-speedometer2 me-1"></i> Tableau de bord
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3" routerLink="/vehicules" routerLinkActive="active fw-bold text-white">
                <i class="bi bi-car-front me-1"></i> Véhicules
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3" routerLink="/clients" routerLinkActive="active fw-bold text-white">
                <i class="bi bi-people me-1"></i> Clients
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3" routerLink="/locations" routerLinkActive="active fw-bold text-white">
                <i class="bi bi-calendar2-check me-1"></i> Locations
              </a>
            </li>
          </ul>

          <div class="d-flex align-items-center gap-2">
            <a routerLink="/locations/new" class="btn btn-primary btn-sm px-3 rounded-pill shadow-sm">
              <i class="bi bi-plus-circle me-1"></i> Nouvelle Location
            </a>
            <span class="badge bg-success-subtle text-success border border-success-subtle ms-2">
              <i class="bi bi-broadcast me-1"></i> Gateway : 8080
            </span>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content Outlet -->
    <main class="min-vh-100">
      <router-outlet></router-outlet>
    </main>

    <!-- Footer -->
    <footer class="bg-white border-top py-3 text-center text-muted small mt-5">
      <div class="container">
        <span>Plateforme DriveEasy — Licence en Informatique et Multimédia (SESAME)</span>
      </div>
    </footer>
  `
})
export class AppComponent {
  title = 'driveeasy-frontend';
}

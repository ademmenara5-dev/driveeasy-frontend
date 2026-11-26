import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Statistiques, Vehicule } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container-fluid py-4">
      <div class="row align-items-center mb-4">
        <div class="col">
          <h2 class="h3 fw-bold text-dark mb-1">Tableau de Bord DriveEasy</h2>
          <p class="text-muted mb-0">Indicateurs clés du parc automobile, activité et chiffre d'affaires</p>
        </div>
        <div class="col-auto">
          <a routerLink="/locations/new" class="btn btn-primary px-3 shadow-sm">
            <i class="bi bi-plus-circle me-1"></i> Nouvelle Location
          </a>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card p-3 border-start border-4 border-primary">
            <div class="d-flex align-items-center">
              <div class="bg-primary-subtle text-primary p-3 rounded-circle me-3">
                <i class="bi bi-car-front-fill fs-4"></i>
              </div>
              <div>
                <span class="text-muted small fw-medium">Véhicules Disponibles</span>
                <h3 class="fw-bold mb-0 text-dark">{{ vehiculesDispo }}</h3>
                <small class="text-success"><i class="bi bi-check2-circle"></i> Prêts à louer</small>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card p-3 border-start border-4 border-danger">
            <div class="d-flex align-items-center">
              <div class="bg-danger-subtle text-danger p-3 rounded-circle me-3">
                <i class="bi bi-key-fill fs-4"></i>
              </div>
              <div>
                <span class="text-muted small fw-medium">Véhicules Loués</span>
                <h3 class="fw-bold mb-0 text-dark">{{ vehiculesLoues }}</h3>
                <small class="text-danger"><i class="bi bi-arrow-repeat"></i> En circulation</small>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card p-3 border-start border-4 border-warning">
            <div class="d-flex align-items-center">
              <div class="bg-warning-subtle text-warning p-3 rounded-circle me-3">
                <i class="bi bi-tools fs-4"></i>
              </div>
              <div>
                <span class="text-muted small fw-medium">En Maintenance</span>
                <h3 class="fw-bold mb-0 text-dark">{{ vehiculesMaintenance }}</h3>
                <small class="text-warning"><i class="bi bi-exclamation-triangle"></i> Indisponibles</small>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card p-3 border-start border-4 border-success">
            <div class="d-flex align-items-center">
              <div class="bg-success-subtle text-success p-3 rounded-circle me-3">
                <i class="bi bi-cash-stack fs-4"></i>
              </div>
              <div>
                <span class="text-muted small fw-medium">Chiffre d'Affaires</span>
                <h3 class="fw-bold mb-0 text-dark">{{ (stats?.chiffreAffairesTotal || 0) | number:'1.2-2' }} DT</h3>
                <small class="text-muted">Mois en cours : {{ (stats?.chiffreAffairesMois || 0) | number:'1.2-2' }} DT</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Status & Operations -->
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="card p-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0">Répartition du Parc Automobile</h5>
              <span class="badge bg-light text-dark border">Total : {{ totalVehicules }} véhicules</span>
            </div>
            
            <div class="progress mb-3" style="height: 24px;">
              <div class="progress-bar bg-success" role="progressbar" 
                   [style.width.%]="(vehiculesDispo / (totalVehicules || 1)) * 100">
                {{ vehiculesDispo }} Dispo
              </div>
              <div class="progress-bar bg-danger" role="progressbar" 
                   [style.width.%]="(vehiculesLoues / (totalVehicules || 1)) * 100">
                {{ vehiculesLoues }} Loués
              </div>
              <div class="progress-bar bg-warning text-dark" role="progressbar" 
                   [style.width.%]="(vehiculesMaintenance / (totalVehicules || 1)) * 100">
                {{ vehiculesMaintenance }} Maint.
              </div>
            </div>

            <div class="table-responsive mt-3">
              <table class="table align-middle">
                <thead class="table-light">
                  <tr>
                    <th>Statut</th>
                    <th>Pourcentage</th>
                    <th>Nombre</th>
                    <th>État</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><span class="badge badge-statut-disponible">DISPONIBLE</span></td>
                    <td>{{ ((vehiculesDispo / (totalVehicules || 1)) * 100) | number:'1.0-1' }}%</td>
                    <td class="fw-bold">{{ vehiculesDispo }}</td>
                    <td><i class="bi bi-circle-fill text-success fs-6"></i> Prêt</td>
                  </tr>
                  <tr>
                    <td><span class="badge badge-statut-loue">LOUÉ</span></td>
                    <td>{{ ((vehiculesLoues / (totalVehicules || 1)) * 100) | number:'1.0-1' }}%</td>
                    <td class="fw-bold">{{ vehiculesLoues }}</td>
                    <td><i class="bi bi-circle-fill text-danger fs-6"></i> En cours</td>
                  </tr>
                  <tr>
                    <td><span class="badge badge-statut-maintenance">MAINTENANCE</span></td>
                    <td>{{ ((vehiculesMaintenance / (totalVehicules || 1)) * 100) | number:'1.0-1' }}%</td>
                    <td class="fw-bold">{{ vehiculesMaintenance }}</td>
                    <td><i class="bi bi-circle-fill text-warning fs-6"></i> Révision</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card p-4 h-100">
            <h5 class="fw-bold mb-3">Activité des Locations</h5>
            <ul class="list-group list-group-flush mb-3">
              <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <span><i class="bi bi-clock-history text-primary me-2"></i> Locations en cours</span>
                <span class="badge bg-primary rounded-pill">{{ stats?.locationsEnCours || 0 }}</span>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <span><i class="bi bi-calendar-check text-info me-2"></i> Réservations à venir</span>
                <span class="badge bg-info text-dark rounded-pill">{{ stats?.locationsReservees || 0 }}</span>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <span><i class="bi bi-check-all text-success me-2"></i> Locations terminées</span>
                <span class="badge bg-success rounded-pill">{{ stats?.locationsTerminees || 0 }}</span>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                <span><i class="bi bi-x-circle text-muted me-2"></i> Locations annulées</span>
                <span class="badge bg-secondary rounded-pill">{{ stats?.locationsAnnulees || 0 }}</span>
              </li>
            </ul>

            <div class="mt-auto">
              <a routerLink="/locations" class="btn btn-outline-primary w-100 mb-2">
                <i class="bi bi-list-ul me-1"></i> Gérer toutes les locations
              </a>
              <a routerLink="/vehicules" class="btn btn-outline-secondary w-100">
                <i class="bi bi-grid me-1"></i> Consulter le catalogue
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  stats?: Statistiques;
  totalVehicules = 0;
  vehiculesDispo = 0;
  vehiculesLoues = 0;
  vehiculesMaintenance = 0;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.getStatistiques().subscribe({
      next: (res) => {
        this.stats = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('[Dashboard] Error stats:', err)
    });

    this.api.getVehicules().subscribe({
      next: (list: Vehicule[]) => {
        this.totalVehicules = list.length;
        this.vehiculesDispo = list.filter(v => v.statut === 'DISPONIBLE').length;
        this.vehiculesLoues = list.filter(v => v.statut === 'LOUE').length;
        this.vehiculesMaintenance = list.filter(v => v.statut === 'MAINTENANCE').length;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('[Dashboard] Error vehicules:', err)
    });
  }
}

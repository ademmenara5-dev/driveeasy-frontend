import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Vehicule } from '../../models/models';

@Component({
  selector: 'app-vehicules-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">Catalogue du Parc Automobile</h2>
          <p class="text-muted mb-0">Consultez, filtrez et gérez la flotte de véhicules DriveEasy</p>
        </div>
        <a routerLink="/vehicules/new" class="btn btn-primary px-3 shadow-sm">
          <i class="bi bi-plus-lg me-1"></i> Ajouter un Véhicule
        </a>
      </div>

      <!-- Filters Bar -->
      <div class="card p-3 mb-4">
        <div class="row g-3 align-items-end">
          <div class="col-md-3">
            <label class="form-label small fw-medium text-muted">Recherche (Marque, Modèle)</label>
            <input type="text" class="form-control" placeholder="ex: Peugeot, Tesla..." [(ngModel)]="searchQuery" (input)="applyFilters()">
          </div>
          <div class="col-md-2">
            <label class="form-label small fw-medium text-muted">Carburant</label>
            <select class="form-select" [(ngModel)]="selectedCarburant" (change)="applyFilters()">
              <option value="">Tous les carburants</option>
              <option value="ESSENCE">Essence</option>
              <option value="DIESEL">Diesel</option>
              <option value="HYBRIDE">Hybride</option>
              <option value="ELECTRIQUE">Électrique</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label small fw-medium text-muted">Statut</label>
            <select class="form-select" [(ngModel)]="selectedStatut" (change)="applyFilters()">
              <option value="">Tous les statuts</option>
              <option value="DISPONIBLE">Disponible</option>
              <option value="LOUE">Loué</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label small fw-medium text-muted">Prix max / jour ({{ maxPrice }} DT)</label>
            <input type="range" class="form-range" min="50" max="300" step="10" [(ngModel)]="maxPrice" (change)="applyFilters()">
          </div>
          <div class="col-md-2 text-end">
            <button class="btn btn-outline-secondary w-100" (click)="resetFilters()">
              <i class="bi bi-arrow-counterclockwise"></i> Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <!-- Vehicles Grid -->
      <div class="row g-4" *ngIf="filteredVehicules.length > 0; else emptyState">
        <div class="col-12 col-md-6 col-lg-4" *ngFor="let v of filteredVehicules">
          <div class="card h-100 overflow-hidden shadow-sm">
            <div class="position-relative" style="height: 200px; background-color: #e2e8f0;">
              <img [src]="v.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500'" 
                   class="w-100 h-100 object-fit-cover" 
                   [alt]="v.marque + ' ' + v.modele">
              <span class="position-absolute top-0 end-0 m-2 badge" 
                    [ngClass]="{
                      'badge-statut-disponible': v.statut === 'DISPONIBLE',
                      'badge-statut-loue': v.statut === 'LOUE',
                      'badge-statut-maintenance': v.statut === 'MAINTENANCE'
                    }">
                {{ v.statut }}
              </span>
            </div>

            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h5 class="fw-bold mb-0 text-dark">{{ v.marque }} {{ v.modele }}</h5>
                  <span class="badge bg-light text-dark border">{{ v.immatriculation }}</span>
                </div>
                <div class="text-end">
                  <span class="fs-4 fw-bold text-primary">{{ v.prixJournalier }} DT</span>
                  <small class="d-block text-muted">/ jour</small>
                </div>
              </div>

              <div class="row g-2 small text-muted my-3 py-2 border-top border-bottom">
                <div class="col-6"><i class="bi bi-calendar3 me-1"></i> Année : {{ v.annee }}</div>
                <div class="col-6"><i class="bi bi-fuel-pump me-1"></i> {{ v.carburant }}</div>
                <div class="col-6"><i class="bi bi-gear me-1"></i> Boîte : {{ v.boite }}</div>
                <div class="col-6"><i class="bi bi-speedometer2 me-1"></i> {{ v.kilometrage | number }} km</div>
                <div class="col-6"><i class="bi bi-people me-1"></i> {{ v.nbPlaces }} places</div>
                <div class="col-6"><i class="bi bi-palette me-1"></i> {{ v.couleur }}</div>
              </div>

              <div class="d-flex justify-content-between align-items-center mt-auto">
                <a [routerLink]="['/vehicules', v.id, 'edit']" class="btn btn-sm btn-outline-secondary">
                  <i class="bi bi-pencil me-1"></i> Modifier
                </a>
                <button class="btn btn-sm btn-outline-danger" 
                        [disabled]="v.statut === 'LOUE'"
                        (click)="deleteVehicule(v.id)">
                  <i class="bi bi-trash me-1"></i> Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ng-template #emptyState>
        <div class="card p-5 text-center my-4">
          <i class="bi bi-search fs-1 text-muted mb-3"></i>
          <h5>Aucun véhicule ne correspond aux filtres sélectionnés</h5>
          <p class="text-muted">Essayez d'ajuster les filtres ou réinitialisez la recherche.</p>
          <div class="mt-2">
            <button class="btn btn-primary" (click)="resetFilters()">Réinitialiser les filtres</button>
          </div>
        </div>
      </ng-template>
    </div>
  `
})
export class VehiculesListComponent implements OnInit {
  vehicules: Vehicule[] = [];
  filteredVehicules: Vehicule[] = [];

  searchQuery = '';
  selectedCarburant = '';
  selectedStatut = '';
  maxPrice = 300;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadVehicules();
  }

  loadVehicules(): void {
    this.api.getVehicules().subscribe({
      next: (list) => {
        this.vehicules = list;
        this.applyFilters();
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  applyFilters(): void {
    this.filteredVehicules = this.vehicules.filter(v => {
      const matchSearch = !this.searchQuery || 
        v.marque.toLowerCase().includes(this.searchQuery.toLowerCase()) || 
        v.modele.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        v.immatriculation.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchCarb = !this.selectedCarburant || v.carburant === this.selectedCarburant;
      const matchStat = !this.selectedStatut || v.statut === this.selectedStatut;
      const matchPrice = !this.maxPrice || v.prixJournalier <= this.maxPrice;
      return matchSearch && matchCarb && matchStat && matchPrice;
    });
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedCarburant = '';
    this.selectedStatut = '';
    this.maxPrice = 300;
    this.applyFilters();
  }

  deleteVehicule(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce véhicule ?')) {
      this.api.deleteVehicule(id).subscribe({
        next: () => this.loadVehicules(),
        error: (err) => alert('Erreur : ' + (err.error?.message || 'Suppression refusée'))
      });
    }
  }
}

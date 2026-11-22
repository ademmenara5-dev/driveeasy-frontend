import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Location } from '../../models/models';

@Component({
  selector: 'app-locations-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">Gestion des Locations</h2>
          <p class="text-muted mb-0">Cycle de vie complet : réservations, départs, retours et annulations</p>
        </div>
        <a routerLink="/locations/new" class="btn btn-primary px-3 shadow-sm">
          <i class="bi bi-plus-lg me-1"></i> Créer une Réservation
        </a>
      </div>

      <!-- Filter Controls -->
      <div class="card p-3 mb-4">
        <div class="row g-3 align-items-center">
          <div class="col-md-4">
            <select class="form-select" [(ngModel)]="selectedStatut" (change)="applyFilters()">
              <option value="">Tous les statuts</option>
              <option value="RESERVEE">Réservée</option>
              <option value="EN_COURS">En cours</option>
              <option value="TERMINEE">Terminée</option>
              <option value="ANNULEE">Annulée</option>
            </select>
          </div>
          <div class="col-md-8 text-end">
            <button class="btn btn-outline-secondary" (click)="resetFilters()">
              <i class="bi bi-arrow-counterclockwise"></i> Rafraîchir
            </button>
          </div>
        </div>
      </div>

      <!-- Locations Table -->
      <div class="card shadow-sm overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>N°</th>
                <th>Client / Véhicule</th>
                <th>Période Prévue</th>
                <th>Tarif & Total</th>
                <th>Pénalités</th>
                <th>Statut</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let l of filteredLocations">
                <td><span class="fw-bold">#{{ l.id }}</span></td>
                <td>
                  <div><i class="bi bi-person me-1 text-primary"></i> Client ID : <strong>{{ l.clientId }}</strong></div>
                  <small class="text-muted"><i class="bi bi-car-front me-1"></i> Véhicule ID : <strong>{{ l.vehiculeId }}</strong></small>
                </td>
                <td>
                  <div>Du <strong>{{ l.dateDebut }}</strong> au <strong>{{ l.dateFinPrevue }}</strong></div>
                  <small *ngIf="l.dateRetourEffectif" class="text-success">
                    <i class="bi bi-box-arrow-in-down-left"></i> Rendu le : {{ l.dateRetourEffectif }}
                  </small>
                </td>
                <td>
                  <div class="fw-bold text-dark">{{ l.montantTotal }} €</div>
                  <small class="text-muted">{{ l.prixJournalierApplique }} €/jour</small>
                </td>
                <td>
                  <span *ngIf="l.penalite > 0" class="badge bg-danger">
                    +{{ l.penalite }} € retard
                  </span>
                  <span *ngIf="l.penalite <= 0" class="text-muted">-</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="{
                    'bg-info text-dark': l.statut === 'RESERVEE',
                    'bg-warning text-dark': l.statut === 'EN_COURS',
                    'bg-success': l.statut === 'TERMINEE',
                    'bg-secondary': l.statut === 'ANNULEE'
                  }">
                    {{ l.statut }}
                  </span>
                </td>
                <td class="text-end">
                  <div class="btn-group btn-group-sm">
                    <!-- Action Démarrage / Départ (si RESERVEE) -->
                    <button *ngIf="l.statut === 'RESERVEE'" class="btn btn-outline-success" (click)="demarrer(l.id)" title="Démarrer la location">
                      <i class="bi bi-play-fill me-1"></i> Départ
                    </button>

                    <!-- Action Retour (si EN_COURS) -->
                    <a *ngIf="l.statut === 'EN_COURS'" [routerLink]="['/locations', l.id, 'retour']" class="btn btn-outline-warning text-dark" title="Enregistrer le retour">
                      <i class="bi bi-box-arrow-in-down-left me-1"></i> Retour
                    </a>

                    <!-- Action Annulation (si non TERMINEE et non ANNULEE) -->
                    <button *ngIf="l.statut === 'RESERVEE' || l.statut === 'EN_COURS'" class="btn btn-outline-danger" (click)="annuler(l.id)" title="Annuler la réservation">
                      <i class="bi bi-x-circle"></i>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="filteredLocations.length === 0">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-inbox fs-2 d-block mb-2"></i>
                  Aucune location trouvée pour ces filtres.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class LocationsListComponent implements OnInit {
  locations: Location[] = [];
  filteredLocations: Location[] = [];
  selectedStatut = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadLocations();
  }

  loadLocations(): void {
    this.api.getLocations().subscribe({
      next: (list) => {
        this.locations = list;
        this.applyFilters();
      },
      error: (err) => console.error(err)
    });
  }

  applyFilters(): void {
    this.filteredLocations = this.locations.filter(l => {
      return !this.selectedStatut || l.statut === this.selectedStatut;
    });
  }

  resetFilters(): void {
    this.selectedStatut = '';
    this.applyFilters();
  }

  demarrer(id: number): void {
    if (confirm('Confirmer le départ de cette location ? Le véhicule passera au statut LOUÉ.')) {
      this.api.demarrerLocation(id).subscribe({
        next: () => this.loadLocations(),
        error: (err) => alert('Erreur : ' + (err.error?.message || err.message))
      });
    }
  }

  annuler(id: number): void {
    if (confirm('Voulez-vous vraiment annuler cette location ?')) {
      this.api.annulerLocation(id).subscribe({
        next: () => this.loadLocations(),
        error: (err) => alert('Erreur : ' + (err.error?.message || err.message))
      });
    }
  }
}

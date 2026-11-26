import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Client, EligibiliteInfo, SimulationResult, Vehicule } from '../../models/models';

@Component({
  selector: 'app-location-new',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container py-4" style="max-width: 900px;">
      <div class="d-flex align-items-center mb-4">
        <a routerLink="/locations" class="btn btn-outline-secondary btn-sm me-3">
          <i class="bi bi-arrow-left"></i>
        </a>
        <h2 class="h3 fw-bold text-dark mb-0">Nouvelle Location — Assistant en Étapes</h2>
      </div>

      <!-- Stepper Navigation -->
      <div class="card p-3 mb-4 shadow-sm">
        <div class="d-flex justify-content-between text-center">
          <div class="step-item" [ngClass]="{'fw-bold text-primary': currentStep === 1, 'text-success': currentStep > 1}">
            <div class="badge rounded-circle p-2 mb-1" [ngClass]="currentStep >= 1 ? 'bg-primary text-white' : 'bg-light text-dark'">1</div>
            <div class="small">Sélection Client</div>
          </div>
          <div class="step-item" [ngClass]="{'fw-bold text-primary': currentStep === 2, 'text-success': currentStep > 2}">
            <div class="badge rounded-circle p-2 mb-1" [ngClass]="currentStep >= 2 ? 'bg-primary text-white' : 'bg-light text-dark'">2</div>
            <div class="small">Période</div>
          </div>
          <div class="step-item" [ngClass]="{'fw-bold text-primary': currentStep === 3, 'text-success': currentStep > 3}">
            <div class="badge rounded-circle p-2 mb-1" [ngClass]="currentStep >= 3 ? 'bg-primary text-white' : 'bg-light text-dark'">3</div>
            <div class="small">Choix Véhicule</div>
          </div>
          <div class="step-item" [ngClass]="{'fw-bold text-primary': currentStep === 4, 'text-success': currentStep > 4}">
            <div class="badge rounded-circle p-2 mb-1" [ngClass]="currentStep >= 4 ? 'bg-primary text-white' : 'bg-light text-dark'">4</div>
            <div class="small">Simulation & Validation</div>
          </div>
        </div>
      </div>

      <!-- STEP 1 : Client Selection & Eligibility Check -->
      <div class="card p-4 shadow-sm" *ngIf="currentStep === 1">
        <h5 class="fw-bold mb-3"><i class="bi bi-person-badge text-primary me-2"></i> Étape 1 : Choisir un Client</h5>
        <div class="mb-3">
          <label class="form-label">Sélectionnez le client dans la base :</label>
          <select class="form-select form-select-lg" [(ngModel)]="selectedClientId" (change)="onClientSelected()">
            <option [ngValue]="undefined">-- Choisir un client --</option>
            <option *ngFor="let c of clients" [ngValue]="c.id">
              {{ c.prenom }} {{ c.nom }} (CIN : {{ c.cin }}, Permis : {{ c.numeroPermis }}) — [{{ c.categorieClient }}]
            </option>
          </select>
        </div>

        <div *ngIf="eligibilite" class="mt-4">
          <div class="alert" [ngClass]="eligibilite.eligible ? 'alert-success' : 'alert-danger'">
            <h6 class="fw-bold mb-1">
              <i class="bi" [ngClass]="eligibilite.eligible ? 'bi-check-circle-fill' : 'bi-x-circle-fill'"></i>
              {{ eligibilite.eligible ? 'Client Éligible' : 'Client Non Éligible' }}
            </h6>
            <p class="mb-0 small">{{ eligibilite.motif }}</p>
          </div>
        </div>

        <div class="d-flex justify-content-end mt-4">
          <button class="btn btn-primary px-4" [disabled]="!eligibilite?.eligible" (click)="currentStep = 2">
            Continuer <i class="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>

      <!-- STEP 2 : Dates Selection -->
      <div class="card p-4 shadow-sm" *ngIf="currentStep === 2">
        <h5 class="fw-bold mb-3"><i class="bi bi-calendar-range text-primary me-2"></i> Étape 2 : Définir la Période de Location</h5>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label fw-medium">Date de Début</label>
            <input type="date" class="form-control" [(ngModel)]="dateDebut" (change)="onDateChanged()">
          </div>
          <div class="col-md-6">
            <label class="form-label fw-medium">Date de Fin Prévue</label>
            <input type="date" class="form-control" [(ngModel)]="dateFinPrevue" (change)="onDateChanged()">
          </div>
        </div>

        <div *ngIf="dateError" class="alert alert-danger mt-3">
          <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ dateError }}
        </div>

        <div class="d-flex justify-content-between mt-4">
          <button class="btn btn-outline-secondary" (click)="currentStep = 1">
            <i class="bi bi-arrow-left me-1"></i> Retour
          </button>
          <button class="btn btn-primary px-4" [disabled]="!isDatesValid()" (click)="loadAvailableVehicles()">
            Rechercher les véhicules disponibles <i class="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>

      <!-- STEP 3 : Choose Available Vehicle -->
      <div class="card p-4 shadow-sm" *ngIf="currentStep === 3">
        <h5 class="fw-bold mb-3"><i class="bi bi-car-front text-primary me-2"></i> Étape 3 : Choisir un Véhicule Disponible</h5>
        <div class="row g-3 mb-4" *ngIf="vehiculesDispo.length > 0; else noVehicles">
          <div class="col-md-6" *ngFor="let v of vehiculesDispo">
            <div class="card p-3 h-100 cursor-pointer border" 
                 [ngClass]="{'border-primary bg-primary-subtle': selectedVehiculeId === v.id}"
                 (click)="selectedVehiculeId = v.id" style="cursor: pointer;">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">{{ v.marque }} {{ v.modele }} ({{ v.annee }})</h6>
                <span class="badge bg-primary fs-6">{{ v.prixJournalier }} DT/j</span>
              </div>
              <small class="text-muted d-block">{{ v.carburant }} | {{ v.boite }} | {{ v.kilometrage | number }} km</small>
              <span class="badge bg-light text-dark border align-self-start mt-2">{{ v.immatriculation }}</span>
            </div>
          </div>
        </div>

        <ng-template #noVehicles>
          <div class="alert alert-warning">
            <i class="bi bi-exclamation-circle me-1"></i> Aucun véhicule disponible actuellement.
          </div>
        </ng-template>

        <div class="d-flex justify-content-between mt-4">
          <button class="btn btn-outline-secondary" (click)="currentStep = 2">
            <i class="bi bi-arrow-left me-1"></i> Retour
          </button>
          <button class="btn btn-primary px-4" [disabled]="!selectedVehiculeId" (click)="runSimulation()">
            Calculer le prix & Continuer <i class="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>

      <!-- STEP 4 : Simulation & Confirmation -->
      <div class="card p-4 shadow-sm" *ngIf="currentStep === 4 && simulation">
        <h5 class="fw-bold mb-3"><i class="bi bi-receipt text-primary me-2"></i> Étape 4 : Devis & Confirmation</h5>
        
        <div class="card bg-light p-3 mb-4 border">
          <div class="row g-2">
            <div class="col-sm-6">
              <span class="text-muted small">Durée de la location :</span>
              <strong class="d-block">{{ simulation.nombreJours }} jour(s)</strong>
            </div>
            <div class="col-sm-6">
              <span class="text-muted small">Prix journalier de base :</span>
              <strong class="d-block">{{ simulation.prixJournalier }} DT / jour</strong>
            </div>
            <div class="col-sm-6">
              <span class="text-muted small">Montant Brut :</span>
              <strong class="d-block">{{ simulation.montantBrut }} DT</strong>
            </div>
            <div class="col-sm-6">
              <span class="text-muted small">Catégorie Client :</span>
              <strong class="d-block">{{ simulation.categorieClient }} (Remise: {{ (simulation.tauxRemise * 100) }}%)</strong>
            </div>
            <div class="col-sm-6" *ngIf="simulation.montantRemise > 0">
              <span class="text-muted small">Montant de la Remise :</span>
              <strong class="d-block text-success">- {{ simulation.montantRemise }} DT</strong>
            </div>
            <div class="col-sm-12 pt-3 border-top mt-2">
              <span class="text-muted small">Montant Total à Payer :</span>
              <h3 class="fw-bold text-primary mb-0">{{ simulation.montantTotal }} DT</h3>
            </div>
          </div>
        </div>

        <div *ngIf="createError" class="alert alert-danger">
          <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ createError }}
        </div>

        <div class="d-flex justify-content-between mt-4">
          <button class="btn btn-outline-secondary" (click)="currentStep = 3">
            <i class="bi bi-arrow-left me-1"></i> Retour
          </button>
          <button class="btn btn-success px-4" [disabled]="isSubmitting" (click)="confirmLocation()">
            <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-1"></span>
            Confirmer la Réservation <i class="bi bi-check-lg ms-1"></i>
          </button>
        </div>
      </div>
    </div>
  `
})
export class LocationNewComponent implements OnInit {
  currentStep = 1;
  clients: Client[] = [];
  selectedClientId?: number;
  eligibilite?: EligibiliteInfo;

  dateDebut: string = new Date().toISOString().split('T')[0];
  dateFinPrevue: string = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
  dateError = '';

  vehiculesDispo: Vehicule[] = [];
  selectedVehiculeId?: number;

  simulation?: SimulationResult;
  isSubmitting = false;
  createError = '';

  constructor(private api: ApiService, private router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.api.getClients().subscribe(c => this.clients = c);

    const clientParam = this.route.snapshot.queryParamMap.get('clientId');
    if (clientParam) {
      this.selectedClientId = Number(clientParam);
      this.onClientSelected();
    }
  }

  onClientSelected(): void {
    if (this.selectedClientId) {
      this.api.checkEligibilite(this.selectedClientId).subscribe({
        next: (res) => this.eligibilite = res,
        error: (err) => console.error(err)
      });
    } else {
      this.eligibilite = undefined;
    }
  }

  onDateChanged(): void {
    this.isDatesValid();
  }

  isDatesValid(): boolean {
    if (!this.dateDebut || !this.dateFinPrevue) {
      this.dateError = 'Les deux dates sont obligatoires.';
      return false;
    }
    if (new Date(this.dateFinPrevue) < new Date(this.dateDebut)) {
      this.dateError = 'La date de fin prévue ne peut pas être antérieure à la date de début.';
      return false;
    }
    this.dateError = '';
    return true;
  }

  loadAvailableVehicles(): void {
    if (!this.isDatesValid()) return;
    this.api.getVehiculesDisponibles(this.dateDebut, this.dateFinPrevue).subscribe({
      next: (list) => {
        this.vehiculesDispo = list;
        this.currentStep = 3;
      },
      error: (err) => alert('Erreur : ' + err.message)
    });
  }

  runSimulation(): void {
    if (!this.selectedClientId || !this.selectedVehiculeId) return;
    this.api.simulatePrice({
      clientId: this.selectedClientId,
      vehiculeId: this.selectedVehiculeId,
      dateDebut: this.dateDebut,
      dateFinPrevue: this.dateFinPrevue
    }).subscribe({
      next: (sim) => {
        this.simulation = sim;
        this.currentStep = 4;
      },
      error: (err) => alert('Erreur lors du calcul : ' + (err.error?.message || err.message))
    });
  }

  confirmLocation(): void {
    if (!this.selectedClientId || !this.selectedVehiculeId) return;

    this.isSubmitting = true;
    this.createError = '';

    this.api.createLocation({
      clientId: this.selectedClientId,
      vehiculeId: this.selectedVehiculeId,
      dateDebut: this.dateDebut,
      dateFinPrevue: this.dateFinPrevue
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/locations']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.createError = err.error?.message || 'Erreur lors de la réservation.';
      }
    });
  }
}

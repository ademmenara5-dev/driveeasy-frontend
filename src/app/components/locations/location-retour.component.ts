import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { LocationEnrichie } from '../../models/models';

@Component({
  selector: 'app-location-retour',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container py-4" style="max-width: 800px;">
      <div class="d-flex align-items-center mb-4">
        <a routerLink="/locations" class="btn btn-outline-secondary btn-sm me-3">
          <i class="bi bi-arrow-left"></i>
        </a>
        <h2 class="h3 fw-bold text-dark mb-0">Enregistrement du Retour Véhicule</h2>
      </div>

      <div class="card p-4 shadow-sm mb-4" *ngIf="locationInfo && !isFinished">
        <h5 class="fw-bold mb-3 border-bottom pb-2">Location #{{ locationInfo.location.id }}</h5>
        
        <div class="row g-3 mb-4">
          <div class="col-sm-6">
            <span class="text-muted small d-block">Client :</span>
            <strong class="fs-6">{{ locationInfo.client?.prenom }} {{ locationInfo.client?.nom }}</strong>
            <small class="text-muted d-block">CIN : {{ locationInfo.client?.cin }}</small>
          </div>
          <div class="col-sm-6">
            <span class="text-muted small d-block">Véhicule :</span>
            <strong class="fs-6">{{ locationInfo.vehicule?.marque }} {{ locationInfo.vehicule?.modele }}</strong>
            <small class="text-muted d-block">Immat : {{ locationInfo.vehicule?.immatriculation }}</small>
          </div>
          <div class="col-sm-6">
            <span class="text-muted small d-block">Date de Début :</span>
            <span>{{ locationInfo.location.dateDebut }}</span>
          </div>
          <div class="col-sm-6">
            <span class="text-muted small d-block">Date de Fin Prévue :</span>
            <span class="fw-bold">{{ locationInfo.location.dateFinPrevue }}</span>
          </div>
          <div class="col-sm-6">
            <span class="text-muted small d-block">Kilométrage de Départ :</span>
            <span>{{ locationInfo.location.kmDepart | number }} km</span>
          </div>
          <div class="col-sm-6">
            <span class="text-muted small d-block">Tarif Journalier :</span>
            <span>{{ locationInfo.location.prixJournalierApplique }} DT/jour</span>
          </div>
        </div>

        <div class="border-top pt-3">
          <h6 class="fw-bold mb-3 text-primary">Informations de Restitution</h6>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-medium">Date Effective de Retour *</label>
              <input type="date" class="form-control" [(ngModel)]="dateRetourEffectif" (change)="checkPenalite()">
              <small *ngIf="hasLatePenalty" class="text-danger fw-bold d-block mt-1">
                <i class="bi bi-exclamation-triangle"></i> Retard constaté : {{ lateDays }} jour(s) de retard !
              </small>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-medium">Kilométrage au Compteur *</label>
              <input type="number" class="form-control" [(ngModel)]="kmRetour" 
                     [min]="locationInfo.location.kmDepart" placeholder="ex: 25000">
              <small class="text-muted">Doit être supérieur à {{ locationInfo.location.kmDepart }} km</small>
            </div>
          </div>
        </div>

        <div *ngIf="errorMessage" class="alert alert-danger mt-3">
          <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ errorMessage }}
        </div>

        <div class="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
          <a routerLink="/locations" class="btn btn-outline-secondary">Annuler</a>
          <button class="btn btn-warning px-4" [disabled]="!kmRetour || isSubmitting" (click)="validerRetour()">
            <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-1"></span>
            Clôturer le Retour & Calculer Pénalités
          </button>
        </div>
      </div>

      <!-- Printable Final Invoice / Summary -->
      <div class="card p-5 shadow border-success" *ngIf="isFinished && locationInfo">
        <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
          <div>
            <h3 class="fw-bold text-success mb-1"><i class="bi bi-check-circle-fill me-2"></i> Location Clôturée avec Succès</h3>
            <span class="text-muted">Récapitulatif final imprimable — Facture de Restitution</span>
          </div>
          <button class="btn btn-outline-primary d-print-none" onclick="window.print()">
            <i class="bi bi-printer me-1"></i> Imprimer
          </button>
        </div>

        <div class="row g-4 mb-4">
          <div class="col-6">
            <h6 class="text-muted small uppercase">Client</h6>
            <h5 class="fw-bold mb-1">{{ locationInfo.client?.prenom }} {{ locationInfo.client?.nom }}</h5>
            <div>CIN : {{ locationInfo.client?.cin }}</div>
            <div>Permis : {{ locationInfo.client?.numeroPermis }}</div>
            <div>Catégorie : {{ locationInfo.client?.categorieClient }}</div>
          </div>
          <div class="col-6 text-end">
            <h6 class="text-muted small uppercase">Véhicule Restitué</h6>
            <h5 class="fw-bold mb-1">{{ locationInfo.vehicule?.marque }} {{ locationInfo.vehicule?.modele }}</h5>
            <div>Immatriculation : {{ locationInfo.vehicule?.immatriculation }}</div>
            <div>Km Départ : {{ locationInfo.location.kmDepart | number }} km</div>
            <div>Km Retour : {{ kmRetour | number }} km (Distance : {{ (kmRetour - locationInfo.location.kmDepart) | number }} km)</div>
          </div>
        </div>

        <table class="table table-bordered mb-4">
          <thead class="table-light">
            <tr>
              <th>Désignation</th>
              <th class="text-end">Détails</th>
              <th class="text-end">Montant</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Location de base</td>
              <td class="text-end">Du {{ locationInfo.location.dateDebut }} au {{ locationInfo.location.dateFinPrevue }}</td>
              <td class="text-end">{{ locationInfo.location.montantTotal }} DT</td>
            </tr>
            <tr *ngIf="lateDays > 0">
              <td class="text-danger fw-bold">Pénalité de retard (1.5 × tarif journalier)</td>
              <td class="text-end text-danger">{{ lateDays }} jour(s) de retard</td>
              <td class="text-end text-danger fw-bold">+ {{ estimatedPenalty }} DT</td>
            </tr>
            <tr class="table-light fs-5 fw-bold">
              <td colspan="2" class="text-end">Total Final :</td>
              <td class="text-end text-primary">{{ finalTotal }} DT</td>
            </tr>
          </tbody>
        </table>

        <div class="alert alert-info d-print-none">
          <i class="bi bi-info-circle me-1"></i> Le statut du véhicule a été réinitialisé à <strong>DISPONIBLE</strong>.
        </div>

        <div class="text-center mt-3 d-print-none">
          <a routerLink="/locations" class="btn btn-primary px-4">Retour à la liste des locations</a>
        </div>
      </div>
    </div>
  `
})
export class LocationRetourComponent implements OnInit {
  locationId?: number;
  locationInfo?: LocationEnrichie;
  dateRetourEffectif: string = new Date().toISOString().split('T')[0];
  kmRetour: number = 0;
  isSubmitting = false;
  isFinished = false;
  errorMessage = '';

  hasLatePenalty = false;
  lateDays = 0;
  estimatedPenalty = 0;
  finalTotal = 0;

  constructor(private route: ActivatedRoute, private api: ApiService, private router: Router) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.locationId = Number(idParam);
      this.api.getLocationById(this.locationId).subscribe({
        next: (info) => {
          this.locationInfo = info;
          this.kmRetour = info.location.kmDepart + 150;
          this.checkPenalite();
        },
        error: (err) => this.errorMessage = 'Impossible de charger la location.'
      });
    }
  }

  checkPenalite(): void {
    if (!this.locationInfo || !this.dateRetourEffectif) return;
    const dateFin = new Date(this.locationInfo.location.dateFinPrevue);
    const dateEff = new Date(this.dateRetourEffectif);

    if (dateEff > dateFin) {
      const diffTime = Math.abs(dateEff.getTime() - dateFin.getTime());
      this.lateDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      this.hasLatePenalty = true;
      this.estimatedPenalty = this.lateDays * this.locationInfo.location.prixJournalierApplique * 1.5;
    } else {
      this.hasLatePenalty = false;
      this.lateDays = 0;
      this.estimatedPenalty = 0;
    }
  }

  validerRetour(): void {
    if (!this.locationId || !this.locationInfo) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    this.api.cloturerRetour(this.locationId, {
      kmRetour: this.kmRetour,
      dateRetourEffectif: this.dateRetourEffectif
    }).subscribe({
      next: (updatedLoc) => {
        this.isSubmitting = false;
        this.isFinished = true;
        this.finalTotal = updatedLoc.montantTotal;
        this.estimatedPenalty = updatedLoc.penalite;
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Erreur lors de la clôture du retour.';
      }
    });
  }
}

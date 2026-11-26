import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-vehicule-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="container py-4" style="max-width: 800px;">
      <div class="d-flex align-items-center mb-4">
        <a routerLink="/vehicules" class="btn btn-outline-secondary btn-sm me-3">
          <i class="bi bi-arrow-left"></i>
        </a>
        <h2 class="h3 fw-bold text-dark mb-0">
          {{ isEditMode ? 'Modifier le Véhicule' : 'Ajouter un Nouveau Véhicule' }}
        </h2>
      </div>

      <div class="card p-4 shadow-sm">
        <form [formGroup]="vehiculeForm" (ngSubmit)="onSubmit()">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-medium">Immatriculation *</label>
              <input type="text" class="form-control" formControlName="immatriculation" placeholder="ex: 123-TN-4567"
                     [ngClass]="{'is-invalid': f['immatriculation'].touched && f['immatriculation'].invalid}">
              <div class="invalid-feedback">L'immatriculation est obligatoire.</div>
            </div>

            <div class="col-md-6">
              <label class="form-label fw-medium">Statut</label>
              <select class="form-select" formControlName="statut">
                <option value="DISPONIBLE">DISPONIBLE</option>
                <option value="LOUE">LOUÉ</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </select>
            </div>

            <div class="col-md-6">
              <label class="form-label fw-medium">Marque *</label>
              <input type="text" class="form-control" formControlName="marque" placeholder="ex: Peugeot"
                     [ngClass]="{'is-invalid': f['marque'].touched && f['marque'].invalid}">
              <div class="invalid-feedback">La marque est obligatoire.</div>
            </div>

            <div class="col-md-6">
              <label class="form-label fw-medium">Modèle *</label>
              <input type="text" class="form-control" formControlName="modele" placeholder="ex: 208"
                     [ngClass]="{'is-invalid': f['modele'].touched && f['modele'].invalid}">
              <div class="invalid-feedback">Le modèle est obligatoire.</div>
            </div>

            <div class="col-md-4">
              <label class="form-label fw-medium">Année *</label>
              <input type="number" class="form-control" formControlName="annee" min="1900" max="2026"
                     [ngClass]="{'is-invalid': f['annee'].touched && f['annee'].invalid}">
              <div class="invalid-feedback">Année valide requise (<= 2026).</div>
            </div>

            <div class="col-md-4">
              <label class="form-label fw-medium">Couleur *</label>
              <input type="text" class="form-control" formControlName="couleur" placeholder="ex: Blanc Nacré"
                     [ngClass]="{'is-invalid': f['couleur'].touched && f['couleur'].invalid}">
            </div>

            <div class="col-md-4">
              <label class="form-label fw-medium">Prix Journalier (DT) *</label>
              <input type="number" class="form-control" formControlName="prixJournalier" min="1" step="0.5"
                     [ngClass]="{'is-invalid': f['prixJournalier'].touched && f['prixJournalier'].invalid}">
              <div class="invalid-feedback">Le prix doit être strictement positif.</div>
            </div>

            <div class="col-md-6">
              <label class="form-label fw-medium">Carburant *</label>
              <select class="form-select" formControlName="carburant">
                <option value="ESSENCE">ESSENCE</option>
                <option value="DIESEL">DIESEL</option>
                <option value="HYBRIDE">HYBRIDE</option>
                <option value="ELECTRIQUE">ÉLECTRIQUE</option>
              </select>
            </div>

            <div class="col-md-6">
              <label class="form-label fw-medium">Boîte de Vitesse *</label>
              <select class="form-select" formControlName="boite">
                <option value="MANUELLE">MANUELLE</option>
                <option value="AUTOMATIQUE">AUTOMATIQUE</option>
              </select>
            </div>

            <div class="col-md-6">
              <label class="form-label fw-medium">Nombre de Places *</label>
              <input type="number" class="form-control" formControlName="nbPlaces" min="1" max="9">
            </div>

            <div class="col-md-6">
              <label class="form-label fw-medium">Kilométrage actuel *</label>
              <input type="number" class="form-control" formControlName="kilometrage" min="0">
            </div>

            <div class="col-12">
              <label class="form-label fw-medium">URL de l'image</label>
              <input type="url" class="form-control" formControlName="imageUrl" placeholder="https://...">
            </div>
          </div>

          <div *ngIf="errorMessage" class="alert alert-danger mt-3">
            <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ errorMessage }}
          </div>

          <div class="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
            <a routerLink="/vehicules" class="btn btn-outline-secondary">Annuler</a>
            <button type="submit" class="btn btn-primary px-4" [disabled]="vehiculeForm.invalid || isSubmitting">
              <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-1"></span>
              {{ isEditMode ? 'Enregistrer les modifications' : 'Créer le véhicule' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class VehiculeFormComponent implements OnInit {
  vehiculeForm!: FormGroup;
  isEditMode = false;
  vehiculeId?: number;
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const currentYear = new Date().getFullYear();
    this.vehiculeForm = this.fb.group({
      immatriculation: ['', [Validators.required]],
      marque: ['', [Validators.required]],
      modele: ['', [Validators.required]],
      annee: [currentYear, [Validators.required, Validators.min(1900), Validators.max(currentYear)]],
      couleur: ['', [Validators.required]],
      carburant: ['ESSENCE', [Validators.required]],
      boite: ['MANUELLE', [Validators.required]],
      nbPlaces: [5, [Validators.required, Validators.min(1)]],
      kilometrage: [0, [Validators.required, Validators.min(0)]],
      prixJournalier: [80, [Validators.required, Validators.min(0.01)]],
      statut: ['DISPONIBLE', [Validators.required]],
      imageUrl: ['']
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.vehiculeId = Number(idParam);
      this.api.getVehiculeById(this.vehiculeId).subscribe({
        next: (v) => this.vehiculeForm.patchValue(v),
        error: (err) => this.errorMessage = 'Impossible de charger le véhicule.'
      });
    }
  }

  get f() { return this.vehiculeForm.controls; }

  onSubmit(): void {
    if (this.vehiculeForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload = this.vehiculeForm.value;

    const request$ = this.isEditMode && this.vehiculeId
      ? this.api.updateVehicule(this.vehiculeId, payload)
      : this.api.createVehicule(payload);

    request$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/vehicules']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || 'Une erreur est survenue lors de l\'enregistrement.';
      }
    });
  }
}

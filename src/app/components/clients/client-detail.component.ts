import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Client, EligibiliteInfo, Location } from '../../models/models';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container py-4" *ngIf="client">
      <div class="d-flex align-items-center mb-4">
        <a routerLink="/clients" class="btn btn-outline-secondary btn-sm me-3">
          <i class="bi bi-arrow-left"></i>
        </a>
        <div>
          <h2 class="h3 fw-bold text-dark mb-0">{{ client.prenom }} {{ client.nom }}</h2>
          <span class="text-muted small">Dossier client n° {{ client.id }} — Inscrit le {{ client.dateInscription }}</span>
        </div>
        <div class="ms-auto">
          <a [routerLink]="['/locations/new']" [queryParams]="{clientId: client.id}" class="btn btn-primary">
            <i class="bi bi-plus-circle me-1"></i> Louer pour ce client
          </a>
        </div>
      </div>

      <div class="row g-4 mb-4">
        <!-- Client Profile Card -->
        <div class="col-md-7">
          <div class="card p-4 h-100">
            <h5 class="fw-bold mb-3 border-bottom pb-2">Informations d'Identité & Contact</h5>
            <div class="row g-3">
              <div class="col-sm-6">
                <span class="text-muted small d-block">CIN</span>
                <span class="fw-bold fs-6">{{ client.cin }}</span>
              </div>
              <div class="col-sm-6">
                <span class="text-muted small d-block">Date de Naissance</span>
                <span class="fw-bold fs-6">{{ client.dateNaissance }}</span>
              </div>
              <div class="col-sm-6">
                <span class="text-muted small d-block">Email</span>
                <span class="fw-bold fs-6">{{ client.email }}</span>
              </div>
              <div class="col-sm-6">
                <span class="text-muted small d-block">Téléphone</span>
                <span class="fw-bold fs-6">{{ client.telephone }}</span>
              </div>
              <div class="col-12">
                <span class="text-muted small d-block">Adresse</span>
                <span class="fw-bold fs-6">{{ client.adresse || 'Non renseignée' }}</span>
              </div>
              <div class="col-sm-6">
                <span class="text-muted small d-block">Numéro de Permis</span>
                <span class="fw-bold fs-6">{{ client.numeroPermis }}</span>
              </div>
              <div class="col-sm-6">
                <span class="text-muted small d-block">Expiration du Permis</span>
                <span class="fw-bold fs-6" [ngClass]="{'text-danger': isExpired(client.dateExpirationPermis)}">
                  {{ client.dateExpirationPermis }}
                  <span *ngIf="isExpired(client.dateExpirationPermis)" class="badge bg-danger ms-1">EXPIRÉ</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Eligibility Card -->
        <div class="col-md-5">
          <div class="card p-4 h-100" [ngClass]="eligibilite?.eligible ? 'border-success' : 'border-danger'">
            <h5 class="fw-bold mb-3 border-bottom pb-2">Contrôle d'Éligibilité</h5>
            
            <div class="text-center my-3">
              <div *ngIf="eligibilite?.eligible" class="text-success mb-2">
                <i class="bi bi-shield-check" style="font-size: 3.5rem;"></i>
                <h4 class="fw-bold mt-2">Client Éligible</h4>
              </div>
              <div *ngIf="!eligibilite?.eligible" class="text-danger mb-2">
                <i class="bi bi-shield-x" style="font-size: 3.5rem;"></i>
                <h4 class="fw-bold mt-2">Client Inéligible</h4>
              </div>
              <p class="text-muted px-3">{{ eligibilite?.motif }}</p>
            </div>

            <ul class="list-group list-group-flush small">
              <li class="list-group-item d-flex justify-content-between px-0">
                <span>Âge requis (≥ 21 ans) :</span>
                <span class="fw-bold" [ngClass]="(eligibilite?.age || 0) >= 21 ? 'text-success' : 'text-danger'">
                  {{ eligibilite?.age }} ans {{ (eligibilite?.age || 0) >= 21 ? '✓' : '✗' }}
                </span>
              </li>
              <li class="list-group-item d-flex justify-content-between px-0">
                <span>Permis en cours de validité :</span>
                <span class="fw-bold" [ngClass]="eligibilite?.permisValide ? 'text-success' : 'text-danger'">
                  {{ eligibilite?.permisValide ? 'Valide ✓' : 'Expiré ✗' }}
                </span>
              </li>
              <li class="list-group-item d-flex justify-content-between px-0">
                <span>Catégorie Fidélité :</span>
                <span class="badge" [ngClass]="{
                  'badge-vip': client.categorieClient === 'VIP',
                  'badge-fidele': client.categorieClient === 'FIDELE',
                  'badge-standard': client.categorieClient === 'STANDARD'
                }">
                  {{ client.categorieClient }}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Rental History -->
      <div class="card p-4">
        <h5 class="fw-bold mb-3">Historique des Locations ({{ locations.length }})</h5>
        <div class="table-responsive" *ngIf="locations.length > 0; else noLocations">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>N°</th>
                <th>Période</th>
                <th>Montant</th>
                <th>Pénalité</th>
                <th>Statut</th>
                <th class="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let l of locations">
                <td class="fw-bold">#{{ l.id }}</td>
                <td>Du {{ l.dateDebut }} au {{ l.dateFinPrevue }}</td>
                <td class="fw-bold text-primary">{{ l.montantTotal }} DT</td>
                <td>{{ l.penalite > 0 ? (l.penalite + ' DT') : '-' }}</td>
                <td>
                  <span class="badge" [ngClass]="{
                    'bg-info': l.statut === 'RESERVEE',
                    'bg-warning text-dark': l.statut === 'EN_COURS',
                    'bg-success': l.statut === 'TERMINEE',
                    'bg-secondary': l.statut === 'ANNULEE'
                  }">
                    {{ l.statut }}
                  </span>
                </td>
                <td class="text-end">
                  <a [routerLink]="['/locations']" class="btn btn-sm btn-outline-secondary">Détails</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #noLocations>
          <p class="text-muted text-center py-4 mb-0">Aucune location enregistrée pour ce client.</p>
        </ng-template>
      </div>
    </div>
  `
})
export class ClientDetailComponent implements OnInit {
  client?: Client;
  eligibilite?: EligibiliteInfo;
  locations: Location[] = [];

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.api.getClientById(id).subscribe(c => this.client = c);
      this.api.checkEligibilite(id).subscribe(e => this.eligibilite = e);
      this.api.getLocations(undefined, id).subscribe(locs => this.locations = locs);
    }
  }

  isExpired(dateStr?: string): boolean {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  }
}

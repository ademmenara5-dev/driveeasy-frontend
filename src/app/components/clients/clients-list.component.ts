import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Client } from '../../models/models';

@Component({
  selector: 'app-clients-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">Gestion de la Clientèle</h2>
          <p class="text-muted mb-0">Consultez les dossiers clients, statuts d'éligibilité et catégories de fidélité</p>
        </div>
      </div>

      <!-- Search & Filters -->
      <div class="card p-3 mb-4">
        <div class="row g-3">
          <div class="col-md-6">
            <div class="input-group">
              <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
              <input type="text" class="form-control" placeholder="Rechercher par nom, prénom, CIN ou email..."
                     [(ngModel)]="searchQuery" (input)="onSearch()">
            </div>
          </div>
          <div class="col-md-3">
            <select class="form-select" [(ngModel)]="selectedCategory" (change)="onSearch()">
              <option value="">Toutes les catégories</option>
              <option value="STANDARD">Standard</option>
              <option value="FIDELE">Fidèle</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
          <div class="col-md-3 text-end">
            <button class="btn btn-outline-secondary w-100" (click)="resetSearch()">
              <i class="bi bi-arrow-counterclockwise"></i> Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <!-- Clients Table -->
      <div class="card shadow-sm overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Client</th>
                <th>CIN</th>
                <th>Coordonnées</th>
                <th>Permis de Conduire</th>
                <th>Catégorie</th>
                <th>Éligibilité</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of filteredClients">
                <td>
                  <div class="d-flex align-items-center">
                    <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 fw-bold"
                         style="width: 38px; height: 38px; font-size: 0.85rem;">
                      {{ c.prenom[0] }}{{ c.nom[0] }}
                    </div>
                    <div>
                      <a [routerLink]="['/clients', c.id]" class="fw-bold text-dark text-decoration-none">
                        {{ c.prenom }} {{ c.nom }}
                      </a>
                      <small class="d-block text-muted">Né(e) le {{ c.dateNaissance }}</small>
                    </div>
                  </div>
                </td>
                <td><span class="badge bg-light text-dark border">{{ c.cin }}</span></td>
                <td>
                  <div><i class="bi bi-envelope text-muted me-1"></i> {{ c.email }}</div>
                  <small class="text-muted"><i class="bi bi-telephone text-muted me-1"></i> {{ c.telephone }}</small>
                </td>
                <td>
                  <div><span class="fw-medium">{{ c.numeroPermis }}</span></div>
                  <small [ngClass]="isPermisExpired(c.dateExpirationPermis) ? 'text-danger fw-bold' : 'text-muted'">
                    <i class="bi bi-calendar-event me-1"></i> Exp: {{ c.dateExpirationPermis }}
                    <span *ngIf="isPermisExpired(c.dateExpirationPermis)" class="badge bg-danger ms-1">EXPIRÉ</span>
                  </small>
                </td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-vip': c.categorieClient === 'VIP',
                    'badge-fidele': c.categorieClient === 'FIDELE',
                    'badge-standard': c.categorieClient === 'STANDARD'
                  }">
                    {{ c.categorieClient }}
                  </span>
                </td>
                <td>
                  <span *ngIf="isClientEligible(c)" class="badge bg-success-subtle text-success border border-success-subtle">
                    <i class="bi bi-check-circle-fill me-1"></i> Éligible
                  </span>
                  <span *ngIf="!isClientEligible(c)" class="badge bg-danger-subtle text-danger border border-danger-subtle">
                    <i class="bi bi-x-circle-fill me-1"></i> Inéligible
                  </span>
                </td>
                <td class="text-end">
                  <a [routerLink]="['/clients', c.id]" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-eye me-1"></i> Fiche Client
                  </a>
                </td>
              </tr>
              <tr *ngIf="filteredClients.length === 0">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-person-x fs-2 d-block mb-2"></i>
                  Aucun client trouvé pour ces critères de recherche.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ClientsListComponent implements OnInit {
  clients: Client[] = [];
  filteredClients: Client[] = [];
  searchQuery = '';
  selectedCategory = '';

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.api.getClients().subscribe({
      next: (list) => {
        this.clients = list;
        this.onSearch();
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  onSearch(): void {
    this.filteredClients = this.clients.filter(c => {
      const q = this.searchQuery.toLowerCase();
      const matchQuery = !q || 
        c.nom.toLowerCase().includes(q) || 
        c.prenom.toLowerCase().includes(q) || 
        c.cin.toLowerCase().includes(q) || 
        c.email.toLowerCase().includes(q);
      const matchCat = !this.selectedCategory || c.categorieClient === this.selectedCategory;
      return matchQuery && matchCat;
    });
  }

  resetSearch(): void {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.onSearch();
  }

  isPermisExpired(dateStr: string): boolean {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  }

  isClientEligible(c: Client): boolean {
    if (!c.dateNaissance || !c.dateExpirationPermis) return false;
    const birthYear = new Date(c.dateNaissance).getFullYear();
    const currentYear = new Date().getFullYear();
    const age = currentYear - birthYear;
    const isExpired = this.isPermisExpired(c.dateExpirationPermis);
    return age >= 21 && !isExpired;
  }
}

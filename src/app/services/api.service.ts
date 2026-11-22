import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Client,
  EligibiliteInfo,
  Location,
  LocationEnrichie,
  SimulationResult,
  Statistiques,
  Vehicule
} from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  // Point d'entrée unique imposé par le cahier des charges : API Gateway (Port 8080)
  private readonly gatewayUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ================= VÉHICULES =================

  getVehicules(categorie?: string, carburant?: string, statut?: string, prixMax?: number): Observable<Vehicule[]> {
    let params = new HttpParams();
    if (categorie) params = params.set('categorie', categorie);
    if (carburant) params = params.set('carburant', carburant);
    if (statut) params = params.set('statut', statut);
    if (prixMax) params = params.set('prixMax', prixMax.toString());
    return this.http.get<Vehicule[]>(`${this.gatewayUrl}/vehicules`, { params });
  }

  getVehiculeById(id: number): Observable<Vehicule> {
    return this.http.get<Vehicule>(`${this.gatewayUrl}/vehicules/${id}`);
  }

  createVehicule(vehicule: Partial<Vehicule>): Observable<Vehicule> {
    return this.http.post<Vehicule>(`${this.gatewayUrl}/vehicules`, vehicule);
  }

  updateVehicule(id: number, vehicule: Partial<Vehicule>): Observable<Vehicule> {
    return this.http.put<Vehicule>(`${this.gatewayUrl}/vehicules/${id}`, vehicule);
  }

  deleteVehicule(id: number): Observable<void> {
    return this.http.delete<void>(`${this.gatewayUrl}/vehicules/${id}`);
  }

  getVehiculesDisponibles(dateDebut?: string, dateFin?: string): Observable<Vehicule[]> {
    let params = new HttpParams();
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);
    return this.http.get<Vehicule[]>(`${this.gatewayUrl}/vehicules/disponibles`, { params });
  }

  // ================= CLIENTS =================

  getClients(search?: string): Observable<Client[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<Client[]>(`${this.gatewayUrl}/clients`, { params });
  }

  getClientById(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.gatewayUrl}/clients/${id}`);
  }

  createClient(client: Partial<Client>): Observable<Client> {
    return this.http.post<Client>(`${this.gatewayUrl}/clients`, client);
  }

  updateClient(id: number, client: Partial<Client>): Observable<Client> {
    return this.http.put<Client>(`${this.gatewayUrl}/clients/${id}`, client);
  }

  deleteClient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.gatewayUrl}/clients/${id}`);
  }

  checkEligibilite(id: number): Observable<EligibiliteInfo> {
    return this.http.get<EligibiliteInfo>(`${this.gatewayUrl}/clients/${id}/eligibilite`);
  }

  // ================= LOCATIONS =================

  getLocations(statut?: string, clientId?: number, vehiculeId?: number): Observable<Location[]> {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    if (clientId) params = params.set('clientId', clientId.toString());
    if (vehiculeId) params = params.set('vehiculeId', vehiculeId.toString());
    return this.http.get<Location[]>(`${this.gatewayUrl}/locations`, { params });
  }

  getLocationById(id: number): Observable<LocationEnrichie> {
    return this.http.get<LocationEnrichie>(`${this.gatewayUrl}/locations/${id}`);
  }

  createLocation(payload: { clientId: number; vehiculeId: number; dateDebut: string; dateFinPrevue: string; kmDepart?: number }): Observable<Location> {
    return this.http.post<Location>(`${this.gatewayUrl}/locations`, payload);
  }

  simulatePrice(payload: { clientId: number; vehiculeId: number; dateDebut: string; dateFinPrevue: string }): Observable<SimulationResult> {
    return this.http.post<SimulationResult>(`${this.gatewayUrl}/locations/simulation`, payload);
  }

  demarrerLocation(id: number): Observable<Location> {
    return this.http.patch<Location>(`${this.gatewayUrl}/locations/${id}/depart`, {});
  }

  cloturerRetour(id: number, payload: { kmRetour: number; dateRetourEffectif?: string }): Observable<Location> {
    return this.http.patch<Location>(`${this.gatewayUrl}/locations/${id}/retour`, payload);
  }

  annulerLocation(id: number): Observable<Location> {
    return this.http.patch<Location>(`${this.gatewayUrl}/locations/${id}/annulation`, {});
  }

  getStatistiques(): Observable<Statistiques> {
    return this.http.get<Statistiques>(`${this.gatewayUrl}/locations/statistiques`);
  }
}

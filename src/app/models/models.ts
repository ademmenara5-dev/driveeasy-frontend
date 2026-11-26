export type Carburant = 'ESSENCE' | 'DIESEL' | 'HYBRIDE' | 'ELECTRIQUE';
export type BoiteVitesse = 'MANUELLE' | 'AUTOMATIQUE';
export type StatutVehicule = 'DISPONIBLE' | 'LOUE' | 'MAINTENANCE';
export type CategorieClient = 'STANDARD' | 'FIDELE' | 'VIP';
export type StatutLocation = 'RESERVEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export interface Vehicule {
  id: number;
  immatriculation: string;
  marque: string;
  modele: string;
  annee: number;
  couleur: string;
  carburant: Carburant;
  boite: BoiteVitesse;
  nbPlaces: number;
  kilometrage: number;
  prixJournalier: number;
  statut: StatutVehicule;
  imageUrl?: string;
}

export interface Client {
  id: number;
  cin: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  email: string;
  telephone: string;
  adresse?: string;
  numeroPermis: string;
  dateExpirationPermis: string;
  categorieClient: CategorieClient;
  dateInscription?: string;
}

export interface EligibiliteInfo {
  clientId: number;
  eligible: boolean;
  age: number;
  permisValide: boolean;
  motif: string;
}

export interface Location {
  id: number;
  clientId: number;
  clientNom?: string;
  vehiculeId: number;
  vehiculeNom?: string;
  dateDebut: string;
  dateFinPrevue: string;
  dateRetourEffectif?: string;
  kmDepart: number;
  kmRetour?: number;
  prixJournalierApplique: number;
  montantTotal: number;
  penalite: number;
  statut: StatutLocation;
  dateCreation: string;
}

export interface LocationEnrichie {
  location: Location;
  client?: Client;
  vehicule?: Vehicule;
}

export interface SimulationResult {
  nombreJours: number;
  prixJournalier: number;
  montantBrut: number;
  categorieClient: string;
  tauxRemise: number;
  montantRemise: number;
  montantTotal: number;
}

export interface Statistiques {
  chiffreAffairesTotal: number;
  chiffreAffairesMois: number;
  totalLocations: number;
  locationsEnCours: number;
  locationsReservees: number;
  locationsTerminees: number;
  locationsAnnulees: number;
  tauxOccupation: number;
  topVehiculesLocationCount: { [key: number]: number };
}

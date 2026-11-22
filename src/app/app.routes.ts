import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { VehiculesListComponent } from './components/vehicules/vehicules-list.component';
import { VehiculeFormComponent } from './components/vehicules/vehicule-form.component';
import { ClientsListComponent } from './components/clients/clients-list.component';
import { ClientDetailComponent } from './components/clients/client-detail.component';
import { LocationNewComponent } from './components/locations/location-new.component';
import { LocationsListComponent } from './components/locations/locations-list.component';
import { LocationRetourComponent } from './components/locations/location-retour.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'vehicules', component: VehiculesListComponent },
  { path: 'vehicules/new', component: VehiculeFormComponent },
  { path: 'vehicules/:id/edit', component: VehiculeFormComponent },
  { path: 'clients', component: ClientsListComponent },
  { path: 'clients/:id', component: ClientDetailComponent },
  { path: 'locations/new', component: LocationNewComponent },
  { path: 'locations', component: LocationsListComponent },
  { path: 'locations/:id/retour', component: LocationRetourComponent },
  { path: 'locations/:id', component: LocationsListComponent },
  { path: '**', redirectTo: 'dashboard' }
];

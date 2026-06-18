import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { ConfiguratorComponent } from './pages/configurator/configurator';
import { AiCopilotComponent } from './pages/ai-copilot/ai-copilot';
import { OwnershipCostComponent } from './pages/ownership-cost/ownership-cost';
import { CustomerDashboardComponent } from './pages/profile/profile';
import { ServicePortalComponent } from './pages/service/service';
import { AdminDashboardComponent } from './pages/dashboard/dashboard';
import { Xuv360ViewComponent } from './pages/xuv360-view/xuv360-view';

export const routes: Routes = [
  { path: 'showroom', component: HomeComponent },
  { path: 'xuv700-360', component: Xuv360ViewComponent },
  { path: 'customizer', component: ConfiguratorComponent },
  { path: 'ai-assistant', component: AiCopilotComponent },
  { path: 'ownership-cost', component: OwnershipCostComponent },
  { path: 'compare', redirectTo: '/customizer', pathMatch: 'full' },
  { path: 'my-account', component: CustomerDashboardComponent },
  { path: 'service', component: ServicePortalComponent },
  { path: 'admin', component: AdminDashboardComponent },
  // Legacy route redirects
  { path: 'home', redirectTo: '/showroom', pathMatch: 'full' },
  { path: 'relax', redirectTo: '/customizer', pathMatch: 'full' },
  { path: 'fun-zone', redirectTo: '/ai-assistant', pathMatch: 'full' },
  { path: 'mood', redirectTo: '/compare', pathMatch: 'full' },
  { path: 'profile', redirectTo: '/my-account', pathMatch: 'full' },
  { path: 'settings', redirectTo: '/service', pathMatch: 'full' },
  { path: 'dashboard', redirectTo: '/admin', pathMatch: 'full' },
  { path: 'auth', redirectTo: '/showroom' },
  { path: '', redirectTo: '/showroom', pathMatch: 'full' },
  { path: '**', redirectTo: '/showroom' }
];

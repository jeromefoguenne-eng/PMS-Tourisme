import type { Language, ModuleId } from '../types/pms';

export const translations: Record<
  Language,
  {
    appTitle: string;
    appSubtitle: string;
    roles: { student: string; teacher: string; admin: string };
    modes: { learning: string; exercise: string; exam: string };
    seasons: { low: string; mid: string; high: string };
    resetBtn: string;
    resetConfirm: string;
    modules: Record<ModuleId, string>;
    dashboard: {
      title: string;
      fillRate: string;
      avgBasket: string;
      circuitMargin: string;
      studentProgress: string;
      planningTitle: string;
      gdsPreviewTitle: string;
      coachTitle: string;
      activeScenario: string;
      advanceDay: string;
      toggleNight: string;
    };
  }
> = {
  fr: {
    appTitle: 'OpenTourismPMS',
    appSubtitle: 'PMS Open Source & Éducatif',
    roles: { student: 'Étudiant', teacher: 'Enseignant', admin: 'Admin' },
    modes: {
      learning: 'Mode Apprentissage',
      exercise: 'Mode Exercice',
      exam: 'Mode Examen',
    },
    seasons: {
      low: 'Basse Saison',
      mid: 'Moyenne Saison',
      high: 'Haute Saison',
    },
    resetBtn: 'Reset',
    resetConfirm: 'Réinitialiser toutes les données de la simulation à leur état initial ?',
    modules: {
      projects_hub: 'Mes Projets & Équipe',
      dashboard: 'Tableau de bord',
      catalog: '1. Paramétrage & Catalogue',
      reservations: '2. Réservations',
      crm: 'CRM Clients & Fidélité',
      circuits: '3. Circuits & Forfaits',
      tourism_info: '4. Office de Tourisme',
      ticketing: '5. Billetterie & Caisse',
      gds: '6. Terminal GDS (Amadeus)',
      reports: '7. Pilotage & Rapports',
      staff_team: 'Gestion du Personnel',
      curriculum: 'Parcours (6 Niveaux)',
      admin_panel: 'Espace Admin & Stats',
    },
    dashboard: {
      title: 'Tableau de bord opérationnel',
      fillRate: 'Taux de remplissage',
      avgBasket: 'Panier moyen',
      circuitMargin: 'Marge circuits',
      studentProgress: 'Progression Étudiant',
      planningTitle: 'Planning & Capacités — Circuits & Activités',
      gdsPreviewTitle: 'Mini-Terminal GDS (Amadeus)',
      coachTitle: 'Conseil Pédagogique',
      activeScenario: 'Scénario actif',
      advanceDay: '+1 Jour',
      toggleNight: 'Clôture Nuit',
    },
  },
  en: {
    appTitle: 'OpenTourismPMS',
    appSubtitle: 'Open Source & Edu PMS',
    roles: { student: 'Student', teacher: 'Teacher', admin: 'Admin' },
    modes: {
      learning: 'Learning Mode',
      exercise: 'Exercise Mode',
      exam: 'Exam Mode',
    },
    seasons: {
      low: 'Low Season',
      mid: 'Mid Season',
      high: 'High Season',
    },
    resetBtn: 'Reset',
    resetConfirm: 'Reset all simulation data to the initial state?',
    modules: {
      projects_hub: 'My Projects & Team',
      dashboard: 'Dashboard',
      catalog: '1. Setup & Catalog',
      reservations: '2. Reservations',
      crm: 'Client CRM & Loyalty',
      circuits: '3. Tours & Packages',
      tourism_info: '4. Tourist Office',
      ticketing: '5. Ticketing & POS',
      gds: '6. GDS Terminal (Amadeus)',
      reports: '7. Analytics & Reports',
      staff_team: 'Staff Management',
      curriculum: 'Curriculum (6 Levels)',
      admin_panel: 'Admin & Global Stats',
    },
    dashboard: {
      title: 'Operational Dashboard',
      fillRate: 'Occupancy / Fill Rate',
      avgBasket: 'Average Basket',
      circuitMargin: 'Tour Margin',
      studentProgress: 'Student Progress',
      planningTitle: 'Schedule & Capacity — Tours & Activities',
      gdsPreviewTitle: 'Mini GDS Terminal (Amadeus)',
      coachTitle: 'Pedagogical Coach',
      activeScenario: 'Active Scenario',
      advanceDay: '+1 Day',
      toggleNight: 'Night Audit',
    },
  },
};

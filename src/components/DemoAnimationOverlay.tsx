import React, { useEffect, useState } from 'react';
import { MousePointer2, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import type { ModuleId } from '../types/pms';

interface DemoStep {
  caption: string;
  cursorX: number; // percentage 0-100
  cursorY: number; // percentage 0-100
  fieldLabel: string;
  typedValue: string;
  actionButton?: string;
}

const DEMO_SCRIPTS: Partial<Record<ModuleId, { title: string; steps: DemoStep[] }>> = {
  projects_hub: {
    title: 'Démo : Créer un projet & gérer votre espace',
    steps: [
      {
        caption: '1. Saisissez le nom de votre nouvel établissement touristique',
        cursorX: 28,
        cursorY: 36,
        fieldLabel: 'Nom du projet',
        typedValue: 'Office de Tourisme Val-de-Loire',
      },
      {
        caption: '2. Choisissez votre ville et votre devise de travail',
        cursorX: 65,
        cursorY: 36,
        fieldLabel: 'Ville & Devise',
        typedValue: 'Tours · EUR (€)',
      },
      {
        caption: '3. Cliquez pour créer et ouvrir votre espace vierge personnalisé',
        cursorX: 50,
        cursorY: 74,
        fieldLabel: 'Action',
        typedValue: 'Projet créé ✓',
        actionButton: '+ Créer et ouvrir ce projet',
      },
    ],
  },
  dashboard: {
    title: 'Démo : Pilotage en temps réel du Tableau de bord',
    steps: [
      {
        caption: '1. Consultez votre taux de remplissage et panier moyen',
        cursorX: 25,
        cursorY: 34,
        fieldLabel: 'Indicateur clé',
        typedValue: 'Taux de remplissage : 78 %',
      },
      {
        caption: '2. Utilisez les raccourcis rapides vers vos opérations',
        cursorX: 72,
        cursorY: 66,
        fieldLabel: 'Raccourci',
        typedValue: 'Ouverture Billetterie QR...',
        actionButton: '+ Émettre un billet QR',
      },
    ],
  },
  catalog: {
    title: 'Démo : Configurer tarifs, activités et facturation',
    steps: [
      {
        caption: '1. Ajoutez une nouvelle activité touristique au catalogue',
        cursorX: 30,
        cursorY: 35,
        fieldLabel: 'Nom de l’activité',
        typedValue: 'Visite Château & Dégustation',
      },
      {
        caption: '2. Définissez le tarif de base et la capacité maximale',
        cursorX: 68,
        cursorY: 35,
        fieldLabel: 'Tarif & Capacité',
        typedValue: '45 € · 20 places max',
      },
      {
        caption: '3. Paramétrez votre préfixe de facture & TVA dans Facturation Modulaire',
        cursorX: 50,
        cursorY: 72,
        fieldLabel: 'Facturation',
        typedValue: 'FAC-2026- · TVA 20 %',
        actionButton: 'Enregistrer au catalogue',
      },
    ],
  },
  reservations: {
    title: 'Démo : Timeline Glisser-Déposer & Réservation',
    steps: [
      {
        caption: '1. Cliquez sur une date vide (+) de la Timeline pour pré-remplir',
        cursorX: 36,
        cursorY: 32,
        fieldLabel: 'Activité & Date choisie',
        typedValue: 'ACT-01 · Demain à 14:00',
      },
      {
        caption: '2. Saisissez le nom et l’e-mail du client (ajouté auto au CRM)',
        cursorX: 66,
        cursorY: 50,
        fieldLabel: 'Client',
        typedValue: 'Claire Martin · claire@mail.com',
      },
      {
        caption: '3. Glissez-déposez le bloc sur la Timeline : le taux s’ajuste tout seul !',
        cursorX: 54,
        cursorY: 76,
        fieldLabel: 'Statut Timeline',
        typedValue: 'Confirmé · Remplissage 75 % (Bientôt plein)',
        actionButton: 'Créer la réservation',
      },
    ],
  },
  crm: {
    title: 'Démo : CRM Clients & Envoi de Promotions',
    steps: [
      {
        caption: '1. Filtrez vos clients abonnés (VIP, Groupes, Résidents)',
        cursorX: 30,
        cursorY: 34,
        fieldLabel: 'Segment ciblé',
        typedValue: 'Clients VIP · 180 pts fidélité',
      },
      {
        caption: '2. Rédigez votre offre et joignez un code promo (-15 %)',
        cursorX: 62,
        cursorY: 52,
        fieldLabel: 'Objet campagne',
        typedValue: 'Offre privilège -15 % code GROUPE15',
      },
      {
        caption: '3. Copiez la liste des e-mails en 1 clic pour Outlook / Gmail',
        cursorX: 52,
        cursorY: 76,
        fieldLabel: 'Presse-papier',
        typedValue: 'sophie@mail.com; marc@mail.com ✓',
        actionButton: 'Copier la liste de mails',
      },
    ],
  },
  circuits: {
    title: 'Démo : Conception de Circuit & Marge',
    steps: [
      {
        caption: '1. Ajoutez une étape et son prix indicatif ou facturé',
        cursorX: 32,
        cursorY: 36,
        fieldLabel: 'Étape du circuit',
        typedValue: 'Excursion Bateau · 35 € / pers.',
      },
      {
        caption: '2. Choisissez d’afficher le prix global ou le détail par activité',
        cursorX: 60,
        cursorY: 70,
        fieldLabel: 'Devis client',
        typedValue: 'Marge brute : 26.5 % · Dossier prêt',
        actionButton: 'Basculer l’affichage client',
      },
    ],
  },
  tourism_info: {
    title: 'Démo : Base Documentaire & Brochure Pro',
    steps: [
      {
        caption: '1. Créez ou sélectionnez vos fiches destination',
        cursorX: 30,
        cursorY: 36,
        fieldLabel: 'Fiche sélectionnée',
        typedValue: 'Centre Historique & Musée',
      },
      {
        caption: '2. Importez votre logo et imprimez une Brochure Pro PDF',
        cursorX: 58,
        cursorY: 72,
        fieldLabel: 'Brochure',
        typedValue: 'Logo intégré · Format A4 prêt ✓',
        actionButton: 'Générer Brochure Pro',
      },
    ],
  },
  ticketing: {
    title: 'Démo : Billetterie QR & Contrôle d’Accès',
    steps: [
      {
        caption: '1. Retrouvez le client depuis le CRM (ou saisissez manuellement)',
        cursorX: 32,
        cursorY: 36,
        fieldLabel: 'Porteur du billet',
        typedValue: 'Sophie Laurent (Client CRM)',
      },
      {
        caption: '2. Encaissez et générez le billet imprimable avec QR Code PAYÉ ✓',
        cursorX: 58,
        cursorY: 72,
        fieldLabel: 'Contrôle QR',
        typedValue: 'TKT-2026-8412 · QR Code généré',
        actionButton: 'Encaisser & Générer Billet QR',
      },
    ],
  },
  reports: {
    title: 'Démo : Pilotage Financier & Exports',
    steps: [
      {
        caption: '1. Visualisez CA consolidé, commissions et rétrocessions',
        cursorX: 35,
        cursorY: 38,
        fieldLabel: 'Chiffre d’affaires',
        typedValue: '1 725,00 € · Commission 10 %',
      },
      {
        caption: '2. Exportez vos bilans en CSV / Excel ou PDF en 1 clic',
        cursorX: 60,
        cursorY: 72,
        fieldLabel: 'Export',
        typedValue: 'pms-notes-export.csv téléchargé ✓',
        actionButton: 'Exporter Notes (CSV)',
      },
    ],
  },
  staff_team: {
    title: 'Démo : Inviter votre Personnel par e-mail',
    steps: [
      {
        caption: '1. Saisissez l’e-mail de votre employé et cochez ses accès',
        cursorX: 34,
        cursorY: 38,
        fieldLabel: 'E-mail & Droits',
        typedValue: 'lucas@agence.com · [Billetterie]',
      },
      {
        caption: '2. Envoyez l’invitation : l’employé choisit son mot de passe !',
        cursorX: 58,
        cursorY: 72,
        fieldLabel: 'Invitation',
        typedValue: 'Lien envoyé · Code INV-AB12CD ✓',
        actionButton: 'Envoyer l’invitation par mail',
      },
    ],
  },
  curriculum: {
    title: 'Démo : Parcours Pédagogique en 6 Niveaux',
    steps: [
      {
        caption: '1. Basculez entre Étudiant / Enseignant et choisissez un niveau',
        cursorX: 32,
        cursorY: 36,
        fieldLabel: 'Parcours',
        typedValue: 'Niveau 3 — Réservation & Billetterie',
      },
      {
        caption: '2. Lancez un scénario pratique ou répondez au quiz interactif',
        cursorX: 58,
        cursorY: 72,
        fieldLabel: 'Scénario actif',
        typedValue: 'SC-04 lancé (+150 pts)',
        actionButton: 'Lancer ce scénario',
      },
    ],
  },
};

interface DemoAnimationOverlayProps {
  activeModule: ModuleId;
  onClose: () => void;
}

export const DemoAnimationOverlay: React.FC<DemoAnimationOverlayProps> = ({ activeModule, onClose }) => {
  const script = DEMO_SCRIPTS[activeModule] ?? DEMO_SCRIPTS.dashboard!;
  const [stepIdx, setStepIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  // Reset animation whenever activeModule changes
  useEffect(() => {
    setStepIdx(0);
    setTypedChars(0);
  }, [activeModule, replayKey]);

  const currentStep = script.steps[stepIdx] ?? script.steps[0];

  useEffect(() => {
    setTypedChars(0);
    const totalLen = currentStep.typedValue.length;
    const charTimer = setInterval(() => {
      setTypedChars((c) => {
        if (c >= totalLen) {
          clearInterval(charTimer);
          return c;
        }
        return c + 1;
      });
    }, 38);

    const nextTimer = setTimeout(() => {
      if (stepIdx < script.steps.length - 1) {
        setStepIdx((s) => s + 1);
      }
    }, Math.max(2400, totalLen * 42 + 1200));

    return () => {
      clearInterval(charTimer);
      clearTimeout(nextTimer);
    };
  }, [stepIdx, currentStep.typedValue, script.steps.length, replayKey]);

  const displayedText = currentStep.typedValue.slice(0, typedChars);

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[370px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[#0891B2] bg-white shadow-2xl overflow-hidden no-print">
      {/* Header */}
      <div className="bg-[#0891B2] px-4 py-2.5 text-white flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold truncate">
          <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
          <span className="truncate">{script.title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setReplayKey((k) => k + 1)}
            title="Rejouer l'animation"
            className="rounded p-1 hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button onClick={onClose} title="Fermer l'assistant démo" className="rounded p-1 hover:bg-white/20">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Simulated Mini-UI Stage with Animated Mouse & Typewriter */}
      <div className="relative h-48 bg-slate-50 border-b border-slate-200 p-4 overflow-hidden select-none">
        {/* Simulated App Input Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {currentStep.fieldLabel}
          </div>
          <div className="rounded-lg border border-[#0891B2] bg-cyan-50/30 px-3 py-2 font-mono text-xs text-slate-900 min-h-[34px] flex items-center">
            <span>{displayedText}</span>
            <span className="ml-0.5 inline-block h-3.5 w-0.5 bg-[#F97316] animate-pulse" />
          </div>
          {currentStep.actionButton && (
            <div className="flex justify-end pt-1">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#F97316] px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                <Play className="h-3 w-3" /> {currentStep.actionButton}
              </span>
            </div>
          )}
        </div>

        {/* Animated Virtual Mouse Cursor */}
        <div
          className="pointer-events-none absolute transition-all duration-700 ease-in-out flex items-center"
          style={{
            left: `${currentStep.cursorX}%`,
            top: `${currentStep.cursorY}%`,
          }}
        >
          <div className="relative">
            <MousePointer2 className="h-6 w-6 text-slate-900 fill-white drop-shadow-md" />
            <span className="absolute -left-1 -top-1 h-4 w-4 rounded-full bg-[#F97316]/40 animate-ping" />
          </div>
        </div>
      </div>

      {/* Caption & Step Dots */}
      <div className="p-3.5 bg-white space-y-2">
        <div className="text-xs font-semibold text-slate-800">{currentStep.caption}</div>
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {script.steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setStepIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIdx ? 'w-6 bg-[#0891B2]' : 'w-2 bg-slate-200'
                }`}
              />
            ))}
          </div>
          <button
            onClick={onClose}
            className="text-[11px] font-semibold text-slate-500 hover:text-[#0891B2]"
          >
            Manipuler librement →
          </button>
        </div>
      </div>
    </div>
  );
};

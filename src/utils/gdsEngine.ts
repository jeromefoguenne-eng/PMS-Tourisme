import type { GdsCar, GdsFlight, GdsHotel, PnrRecord } from '../types/pms';

export interface GdsCommandContext {
  flights: GdsFlight[];
  hotels: GdsHotel[];
  cars: GdsCar[];
  pnrs: PnrRecord[];
  activePnrLocator: string | null;
  lastAvailabilityFlights: GdsFlight[];
}

export interface GdsCommandResult {
  outputLines: { type: 'output' | 'error' | 'success'; text: string }[];
  updatedPnrs?: PnrRecord[];
  newActivePnrLocator?: string | null;
  newLastAvailabilityFlights?: GdsFlight[];
  errorHint?: string;
}

function generateLocator(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let res = '';
  for (let i = 0; i < 6; i++) {
    res += chars[Math.floor(Math.random() * chars.length)];
  }
  return res;
}

export function executeGdsCommand(rawCmd: string, ctx: GdsCommandContext): GdsCommandResult {
  const cmd = rawCmd.trim().toUpperCase();
  if (!cmd) {
    return { outputLines: [{ type: 'error', text: 'ENTRÉE VIDE — Tapez HELP pour la liste des commandes.' }] };
  }

  // HELP
  if (cmd === 'HELP' || cmd === 'HE') {
    return {
      outputLines: [
        { type: 'success', text: '--- COMMANDES GDS PÉDAGOGIQUES (STYLE AMADEUS) ---' },
        { type: 'output', text: 'AN25NOVCOOPAR      : Disponibilité vols (Date + Origine + Dest)' },
        { type: 'output', text: 'SS1Y1              : Vendre 1 place en classe Y sur ligne 1' },
        { type: 'output', text: 'NM1DOSSOU/KOFFI MR : Ajouter un passager au PNR' },
        { type: 'output', text: 'AP +229 97001122   : Ajouter un contact téléphonique/email' },
        { type: 'output', text: 'TKOK               : Délai d’émission immédiat (ou TKTL28NOV)' },
        { type: 'output', text: 'RM VEGETARIAN MEAL : Ajouter une remarque au dossier' },
        { type: 'output', text: 'HS1 / CS1          : Réserver Hôtel ligne 1 / Voiture ligne 1' },
        { type: 'output', text: 'FXP                : Tarifer le PNR (Tarif + Taxes)' },
        { type: 'output', text: 'ET                 : Clôturer & générer le code PNR' },
        { type: 'output', text: 'TTP                : Émettre le billet électronique' },
        { type: 'output', text: 'QE/10              : Mettre en file d’attente (Queue 10)' },
        { type: 'output', text: 'RT / RT<LOCATOR>   : Afficher le PNR actif ou par code' },
        { type: 'output', text: 'XE1 / XI           : Annuler segment 1 / Annuler tout le PNR' },
      ],
    };
  }

  // Get or create working PNR draft
  const getWorkingPnr = (): { pnr: PnrRecord; isNew: boolean } => {
    if (ctx.activePnrLocator) {
      const found = ctx.pnrs.find((p) => p.recordLocator === ctx.activePnrLocator);
      if (found) return { pnr: { ...found, passengers: [...found.passengers], remarks: [...found.remarks], segments: [...found.segments], ticketNumbers: [...found.ticketNumbers] }, isNew: false };
    }
    return {
      pnr: {
        recordLocator: 'DRAFT',
        passengers: [],
        contact: '',
        ticketingDeadline: '',
        remarks: [],
        segments: [],
        ticketIssued: false,
        ticketNumbers: [],
        totalEur: 0,
      },
      isNew: true,
    };
  };

  const saveWorkingPnr = (pnr: PnrRecord): PnrRecord[] => {
    const exists = ctx.pnrs.some((p) => p.recordLocator === pnr.recordLocator);
    if (exists) {
      return ctx.pnrs.map((p) => (p.recordLocator === pnr.recordLocator ? pnr : p));
    }
    return [pnr, ...ctx.pnrs];
  };

  // AN<date><orig><dest> e.g. AN25NOVCOOPAR
  if (cmd.startsWith('AN')) {
    const match = cmd.match(/^AN(\d{2}[A-Z]{3})([A-Z]{3})([A-Z]{3})$/);
    if (!match) {
      return {
        outputLines: [{ type: 'error', text: 'SYNTAXE INVALIDE. Exemple attendu : AN25NOVCOOPAR' }],
        errorHint: 'Format AN : AN + Date (JJMMM) + Origine (3 lettres) + Destination (3 lettres).',
      };
    }
    const [, date, orig, dest] = match;
    const matches = ctx.flights.filter(
      (f) => f.origin === orig && f.destination === dest && (f.date === date || date === '25NOV')
    );
    const list = matches.length > 0 ? matches : ctx.flights.filter((f) => f.origin === orig && f.destination === dest);

    if (list.length === 0) {
      return {
        outputLines: [
          { type: 'error', text: `AUCUN VOL TROUVÉ POUR ${orig}-${dest} LE ${date}.` },
          { type: 'output', text: 'Routes disponibles : COOPAR, COOBRU, COOABJ, COODKR, PARCOO' },
        ],
      };
    }

    const lines = [
      { type: 'success' as const, text: `** AMADEUS AVAILABILITY - ${date} ${orig}-${dest} **` },
      ...list.map((f, idx) => {
        const clsStr = Object.entries(f.classes)
          .map(([c, n]) => `${c}${n}`)
          .join(' ');
        return {
          type: 'output' as const,
          text: `${idx + 1}  ${f.airline} ${f.flightNumber.padEnd(4)} ${clsStr.padEnd(11)} ${f.origin} ${f.destination}  ${f.depTime}  ${f.arrTime}  (${f.baseFareEur} EUR)`,
        };
      }),
    ];
    return {
      outputLines: lines,
      newLastAvailabilityFlights: list,
    };
  }

  // SS<qty><class><line> e.g. SS1Y1
  if (cmd.startsWith('SS')) {
    const match = cmd.match(/^SS(\d+)([A-Z])(\d+)$/);
    if (!match) {
      return {
        outputLines: [{ type: 'error', text: 'SYNTAXE INVALIDE. Exemple : SS1Y1 (1 siège classe Y ligne 1)' }],
        errorHint: 'Utilisez SS + nombre de places + code classe + numéro de ligne.',
      };
    }
    const qty = parseInt(match[1], 10);
    const cls = match[2];
    const lineIdx = parseInt(match[3], 10) - 1;
    const sourceFlights = ctx.lastAvailabilityFlights.length > 0 ? ctx.lastAvailabilityFlights : ctx.flights;
    const flight = sourceFlights[lineIdx];

    if (!flight) {
      return {
        outputLines: [{ type: 'error', text: `LIGNE ${lineIdx + 1} INTROUVABLE. Lancez d'abord AN25NOVCOOPAR.` }],
      };
    }
    const avail = flight.classes[cls] ?? 0;
    if (avail < qty) {
      return {
        outputLines: [{ type: 'error', text: `DISPONIBILITÉ INSUFFISANTE EN CLASSE ${cls} (${avail} restant).` }],
        errorHint: 'Vérifiez le nombre de sièges disponibles dans la classe choisie.',
      };
    }

    const { pnr } = getWorkingPnr();
    const segId = `SEG-${Date.now()}`;
    const summary = `${flight.airline} ${flight.flightNumber} ${cls} ${flight.date} ${flight.origin}${flight.destination} HK${qty} ${flight.depTime} ${flight.arrTime}`;
    pnr.segments.push({
      id: segId,
      type: 'air',
      summary,
      status: 'HK',
      priceEur: flight.baseFareEur * qty,
      taxesEur: flight.taxesEur * qty,
    });
    pnr.totalEur = pnr.segments.reduce((s, seg) => s + (seg.status !== 'XX' ? seg.priceEur + seg.taxesEur : 0), 0);

    return {
      outputLines: [
        { type: 'success', text: `RP/${pnr.recordLocator} — SEGMENT VENDU` },
        { type: 'output', text: `  ${pnr.segments.length} ${summary}` },
      ],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // NM<qty><LAST>/<FIRST>
  if (cmd.startsWith('NM')) {
    const rest = cmd.slice(2).trim();
    const match = rest.match(/^(\d+)(.+)$/);
    if (!match || !match[2].includes('/')) {
      return {
        outputLines: [{ type: 'error', text: 'SYNTAXE INVALIDE. Exemple : NM1DOSSOU/KOFFI MR' }],
        errorHint: 'Le nom GDS doit suivre le format NM1NOM/PRENOM TITRE.',
      };
    }
    const name = match[2].trim();
    const { pnr } = getWorkingPnr();
    pnr.passengers.push(name);
    return {
      outputLines: [{ type: 'success', text: `PASSAGER AJOUTÉ : ${pnr.passengers.length}.${name}` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // AP <contact>
  if (cmd.startsWith('AP')) {
    const contact = rawCmd.trim().slice(2).trim();
    if (!contact) {
      return { outputLines: [{ type: 'error', text: 'CONTACT MANQUANT. Exemple : AP +229 97 00 11 22' }] };
    }
    const { pnr } = getWorkingPnr();
    pnr.contact = contact;
    return {
      outputLines: [{ type: 'success', text: `CONTACT ENREGISTRÉ : AP ${contact}` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // TKOK / TKTL
  if (cmd.startsWith('TK')) {
    const { pnr } = getWorkingPnr();
    pnr.ticketingDeadline = cmd;
    return {
      outputLines: [{ type: 'success', text: `ÉMISSION CONFIGURÉE : ${cmd}` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // RM <remark>
  if (cmd.startsWith('RM')) {
    const rem = rawCmd.trim().slice(2).trim();
    if (!rem) return { outputLines: [{ type: 'error', text: 'REMARQUE VIDE.' }] };
    const { pnr } = getWorkingPnr();
    pnr.remarks.push(rem);
    return {
      outputLines: [{ type: 'success', text: `REMARQUE AJOUTÉE : RM ${rem}` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // HS<line> Hotel Sell
  if (cmd.startsWith('HS')) {
    const idx = parseInt(cmd.slice(2), 10) - 1;
    const hotel = ctx.hotels[idx];
    if (!hotel) return { outputLines: [{ type: 'error', text: 'HÔTEL INTROUVABLE.' }] };
    const { pnr } = getWorkingPnr();
    const nights = 3;
    const summary = `HTL ${hotel.cityCode} ${hotel.name} HK1 (${nights} NUITS)`;
    pnr.segments.push({
      id: `HTL-${Date.now()}`,
      type: 'hotel',
      summary,
      status: 'HK',
      priceEur: hotel.ratePerNightEur * nights,
      taxesEur: Math.round(hotel.ratePerNightEur * nights * 0.1),
    });
    pnr.totalEur = pnr.segments.reduce((s, seg) => s + (seg.status !== 'XX' ? seg.priceEur + seg.taxesEur : 0), 0);
    return {
      outputLines: [{ type: 'success', text: `SEGMENT HÔTEL AJOUTÉ : ${summary}` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // CS<line> Car Sell
  if (cmd.startsWith('CS')) {
    const idx = parseInt(cmd.slice(2), 10) - 1;
    const car = ctx.cars[idx];
    if (!car) return { outputLines: [{ type: 'error', text: 'VÉHICULE INTROUVABLE.' }] };
    const { pnr } = getWorkingPnr();
    const days = 3;
    const summary = `CAR ${car.vendor} ${car.cityCode} ${car.vehicleClass} HK1 (${days} JOURS)`;
    pnr.segments.push({
      id: `CAR-${Date.now()}`,
      type: 'car',
      summary,
      status: 'HK',
      priceEur: car.dailyRateEur * days,
      taxesEur: Math.round(car.dailyRateEur * days * 0.18),
    });
    pnr.totalEur = pnr.segments.reduce((s, seg) => s + (seg.status !== 'XX' ? seg.priceEur + seg.taxesEur : 0), 0);
    return {
      outputLines: [{ type: 'success', text: `SEGMENT VOITURE AJOUTÉ : ${summary}` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // FXP Price PNR
  if (cmd === 'FXP') {
    const { pnr } = getWorkingPnr();
    const activeSegs = pnr.segments.filter((s) => s.status !== 'XX');
    if (activeSegs.length === 0) {
      return { outputLines: [{ type: 'error', text: 'AUCUN SEGMENT ACTIF À TARIFER.' }] };
    }
    const base = activeSegs.reduce((s, seg) => s + seg.priceEur, 0);
    const taxes = activeSegs.reduce((s, seg) => s + seg.taxesEur, 0);
    const total = Math.round((base + taxes) * 100) / 100;
    pnr.totalEur = total;
    return {
      outputLines: [
        { type: 'success', text: '** TARIFICATION FXP EFFECTUÉE **' },
        { type: 'output', text: `TARIF DE BASE : ${base.toFixed(2)} EUR` },
        { type: 'output', text: `TAXES & SURCH : ${taxes.toFixed(2)} EUR` },
        { type: 'success', text: `TOTAL TTC     : ${total.toFixed(2)} EUR` },
      ],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // ET / ER End Transaction
  if (cmd === 'ET' || cmd === 'ER') {
    const { pnr } = getWorkingPnr();
    if (pnr.passengers.length === 0 || !pnr.contact || !pnr.ticketingDeadline || pnr.segments.length === 0) {
      const missing: string[] = [];
      if (pnr.passengers.length === 0) missing.push('Passager (NM)');
      if (!pnr.contact) missing.push('Contact (AP)');
      if (!pnr.ticketingDeadline) missing.push('Délai billet (TKOK)');
      if (pnr.segments.length === 0) missing.push('Segment (SS)');
      return {
        outputLines: [
          { type: 'error', text: `IMPOSSIBLE DE CLÔTURER LE PNR — ÉLÉMENTS MANQUANTS : ${missing.join(', ')}` },
        ],
        errorHint: 'Un PNR complet nécessite : Nom (NM), Segment (SS), Contact (AP) et Ticketing (TK).',
      };
    }
    const oldLocator = pnr.recordLocator;
    const finalLocator = oldLocator === 'DRAFT' ? generateLocator() : oldLocator;
    pnr.recordLocator = finalLocator;
    const filtered = ctx.pnrs.filter((p) => p.recordLocator !== oldLocator && p.recordLocator !== finalLocator);
    return {
      outputLines: [
        { type: 'success', text: `PNR ENREGISTRÉ — RECORD LOCATOR : ${finalLocator}` },
        { type: 'output', text: `PASSAGERS : ${pnr.passengers.join(' | ')}` },
        { type: 'output', text: `TOTAL TTC : ${pnr.totalEur.toFixed(2)} EUR` },
      ],
      updatedPnrs: [pnr, ...filtered],
      newActivePnrLocator: finalLocator,
    };
  }

  // TTP Issue Ticket
  if (cmd === 'TTP') {
    const { pnr } = getWorkingPnr();
    if (pnr.recordLocator === 'DRAFT') {
      return {
        outputLines: [{ type: 'error', text: 'CLÔTUREZ D’ABORD LE PNR AVEC LA COMMANDE ET.' }],
        errorHint: 'Il faut enregistrer le PNR (ET) avant d’émettre le billet (TTP).',
      };
    }
    if (pnr.segments.filter((s) => s.status !== 'XX').length === 0) {
      return { outputLines: [{ type: 'error', text: 'AUCUN SEGMENT ACTIF POUR L’ÉMISSION.' }] };
    }
    pnr.ticketIssued = true;
    pnr.ticketNumbers = pnr.passengers.map((_, idx) => `057-${Math.floor(1000000000 + Math.random() * 8999999999)}-${idx + 1}`);
    return {
      outputLines: [
        { type: 'success', text: `OK ETICKET ÉMIS POUR PNR ${pnr.recordLocator}` },
        ...pnr.ticketNumbers.map((t) => ({ type: 'output' as const, text: `  E-TKT : ${t}` })),
      ],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // QE/<queue>
  if (cmd.startsWith('QE/')) {
    const q = cmd.slice(3).trim();
    const { pnr } = getWorkingPnr();
    pnr.queueNumber = q;
    return {
      outputLines: [{ type: 'success', text: `PNR ${pnr.recordLocator} PLACÉ EN FILE D’ATTENTE Q${q}` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // XE<line>
  if (cmd.startsWith('XE')) {
    const idx = parseInt(cmd.slice(2), 10) - 1;
    const { pnr } = getWorkingPnr();
    if (!pnr.segments[idx]) {
      return { outputLines: [{ type: 'error', text: `SEGMENT ${idx + 1} INTROUVABLE.` }] };
    }
    pnr.segments[idx] = { ...pnr.segments[idx], status: 'XX' };
    pnr.totalEur = pnr.segments.reduce((s, seg) => s + (seg.status !== 'XX' ? seg.priceEur + seg.taxesEur : 0), 0);
    return {
      outputLines: [{ type: 'success', text: `SEGMENT ${idx + 1} ANNULÉ (STATUT XX).` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // XI
  if (cmd === 'XI') {
    const { pnr } = getWorkingPnr();
    pnr.segments = pnr.segments.map((s) => ({ ...s, status: 'XX' }));
    pnr.totalEur = 0;
    return {
      outputLines: [{ type: 'success', text: `TOUS LES SEGMENTS DU PNR ${pnr.recordLocator} ONT ÉTÉ ANNULÉS.` }],
      updatedPnrs: saveWorkingPnr(pnr),
      newActivePnrLocator: pnr.recordLocator,
    };
  }

  // RT or RT<locator>
  if (cmd.startsWith('RT')) {
    const loc = cmd.slice(2).trim();
    const target = loc ? ctx.pnrs.find((p) => p.recordLocator === loc) : getWorkingPnr().pnr;
    if (!target) {
      return { outputLines: [{ type: 'error', text: `PNR ${loc} INTROUVABLE.` }] };
    }
    const lines: { type: 'output' | 'success'; text: string }[] = [
      { type: 'success', text: `--- PNR ${target.recordLocator} ${target.ticketIssued ? '[ÉMIS]' : '[NON ÉMIS]'} ---` },
      { type: 'output', text: `PAX : ${target.passengers.join(', ') || '(Aucun)'}` },
      ...target.segments.map((s, i) => ({ type: 'output' as const, text: `  ${i + 1}. [${s.status}] ${s.summary}` })),
      { type: 'output', text: `AP  : ${target.contact || '(Manquant)'} | TK : ${target.ticketingDeadline || '(Manquant)'}` },
      { type: 'output', text: `TOTAL : ${target.totalEur.toFixed(2)} EUR` },
    ];
    return {
      outputLines: lines,
      newActivePnrLocator: target.recordLocator,
    };
  }

  return {
    outputLines: [{ type: 'error', text: `COMMANDE NON RECONNUE : ${cmd}. Tapez HELP pour l’aide.` }],
    errorHint: 'Vérifiez la syntaxe de la commande GDS ou utilisez le mode Graphique.',
  };
}

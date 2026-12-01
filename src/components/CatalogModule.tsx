import React, { useState } from 'react';
import { Building2, Clock, Plus, Receipt, Tag, Ticket, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { usePms } from '../store/PmsContext';
import type { BillingSettings, OrganizationType, ProductCategory } from '../types/pms';
import { calculateProductUnitPriceEur, formatMoney } from '../utils/currency';

export const CatalogModule: React.FC = () => {
  const {
    state,
    updateOrganization,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductActive,
    addPromoCode,
    updateTicketCategories,
    updateReservationSlots,
  } = usePms();
  const [tab, setTab] = useState<'products' | 'promos' | 'org' | 'billing' | 'ticketing_slots'>('products');
  const [newSlot, setNewSlot] = useState('15:00');
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatPrice, setNewCatPrice] = useState(20);

  // New Product form
  const [showAddProd, setShowAddProd] = useState(false);
  const [pCode, setPCode] = useState('VIS-NEW');
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('visit');
  const [pCap, setPCap] = useState(20);
  const [pPrice, setPPrice] = useState(35);
  const [pLocation, setPLocation] = useState('Cotonou');

  // New Promo form
  const [promoCode, setPromoCode] = useState('');
  const [promoPct, setPromoPct] = useState(15);
  const [promoMin, setPromoMin] = useState(1);
  const [promoDesc, setPromoDesc] = useState('');

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    addProduct({
      code: pCode.toUpperCase(),
      name: pName.trim(),
      nameEn: pName.trim(),
      category: pCategory,
      description: `Produit ${pCategory} configuré dans le PMS.`,
      durationHours: 4,
      capacity: pCap,
      basePriceEur: pPrice,
      childDiscountPct: 30,
      groupDiscountPct: 15,
      residentDiscountPct: 25,
      seasonMultipliers: { low: 0.85, mid: 1.0, high: 1.2 },
      active: true,
      location: pLocation,
    });
    setPName('');
    setShowAddProd(false);
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    addPromoCode({
      code: promoCode.trim().toUpperCase(),
      discountPct: promoPct,
      minParticipants: promoMin,
      active: true,
      description: promoDesc.trim() || `Remise -${promoPct}%`,
    });
    setPromoCode('');
    setPromoDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">1. Paramétrage & Catalogue</h1>
          <p className="text-sm text-slate-500">
            Configuration de l’organisation touristique, des produits, capacités, saisons et codes promo.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            onClick={() => setTab('products')}
            className={`rounded-lg px-3 py-1.5 ${tab === 'products' ? 'bg-[#0F4C5C] text-white' : 'text-slate-600'}`}
          >
            Catalogue Produits ({state.products.length})
          </button>
          <button
            onClick={() => setTab('promos')}
            className={`rounded-lg px-3 py-1.5 ${tab === 'promos' ? 'bg-[#0F4C5C] text-white' : 'text-slate-600'}`}
          >
            Codes Promo ({state.promoCodes.length})
          </button>
          <button
            onClick={() => setTab('org')}
            className={`rounded-lg px-3 py-1.5 ${tab === 'org' ? 'bg-[#0F4C5C] text-white' : 'text-slate-600'}`}
          >
            Organisation
          </button>
          <button
            onClick={() => setTab('billing')}
            className={`rounded-lg px-3 py-1.5 ${tab === 'billing' ? 'bg-[#0F4C5C] text-white' : 'text-slate-600'}`}
          >
            Facturation Modulaire
          </button>
          <button
            onClick={() => setTab('ticketing_slots')}
            className={`rounded-lg px-3 py-1.5 ${tab === 'ticketing_slots' ? 'bg-[#0F4C5C] text-white' : 'text-slate-600'}`}
          >
            Billetterie & Créneaux
          </button>
        </div>
      </div>

      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowAddProd(!showAddProd)}
              className="flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]"
            >
              <Plus className="h-4 w-4" /> Nouveau produit
            </button>
          </div>

          {showAddProd && (
            <form
              onSubmit={handleCreateProduct}
              className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Code produit</label>
                <input
                  value={pCode}
                  onChange={(e) => setPCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nom du produit / activité</label>
                <input
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Ex: Jardin des Plantes & Nature de Porto-Novo"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Catégorie</label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="visit">Visite</option>
                  <option value="activity">Activité</option>
                  <option value="circuit">Circuit</option>
                  <option value="package">Forfait</option>
                  <option value="accommodation">Hébergement</option>
                  <option value="transport">Transport</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Capacité max (pax)</label>
                <input
                  type="number"
                  min={1}
                  value={pCap}
                  onChange={(e) => setPCap(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tarif base Adulte (EUR)</label>
                <input
                  type="number"
                  min={0}
                  value={pPrice}
                  onChange={(e) => setPPrice(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Localisation</label>
                <input
                  value={pLocation}
                  onChange={(e) => setPLocation(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="md:col-span-2 flex items-end justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddProd(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F4C5C] px-4 py-2 text-xs font-semibold text-white"
                >
                  Enregistrer au catalogue
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">Capacité</th>
                  <th className="px-4 py-3">Tarif Adulte ({state.clock.season})</th>
                  <th className="px-4 py-3">Tarif Résident</th>
                  <th className="px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.products.map((prod) => {
                  const adultPrice = calculateProductUnitPriceEur(prod, state.clock.season, 'adult');
                  const resPrice = calculateProductUnitPriceEur(prod, state.clock.season, 'resident');
                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F4C5C]">{prod.code}</td>
                      <td className="px-4 py-3">
                        <input
                          value={prod.name}
                          onChange={(e) => updateProduct({ ...prod, name: e.target.value, nameEn: e.target.value })}
                          className="w-full rounded border border-transparent hover:border-slate-200 focus:border-[#0F4C5C] px-1.5 py-0.5 font-semibold text-slate-900 bg-transparent"
                        />
                        <div className="text-xs text-slate-500 px-1.5">
                          {prod.location} · {prod.durationHours}h · Base :
                          <input
                            type="number"
                            min={0}
                            value={prod.basePriceEur}
                            onChange={(e) => updateProduct({ ...prod, basePriceEur: Math.max(0, Number(e.target.value)) })}
                            className="ml-1 w-16 rounded border border-slate-200 px-1 py-0.5 text-xs font-bold text-slate-800"
                          />{' '}
                          €
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {prod.bookedCount}/
                        <input
                          type="number"
                          min={1}
                          value={prod.capacity}
                          onChange={(e) => updateProduct({ ...prod, capacity: Math.max(1, Number(e.target.value)) })}
                          className="ml-1 w-14 rounded border border-slate-200 px-1 py-0.5 text-xs font-bold"
                        />
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {formatMoney(adultPrice, state.currencyDisplay)}
                      </td>
                      <td className="px-4 py-3 text-emerald-700 font-medium">
                        {formatMoney(resPrice, state.currencyDisplay)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleProductActive(prod.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold"
                          >
                            {prod.active ? (
                              <span className="flex items-center gap-1 text-emerald-700">
                                <ToggleRight className="h-5 w-5" /> Actif
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-slate-400">
                                <ToggleLeft className="h-5 w-5" /> Inactif
                              </span>
                            )}
                          </button>
                          <button
                            onClick={() => deleteProduct(prod.id)}
                            title="Supprimer ce produit"
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'promos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form
            onSubmit={handleCreatePromo}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-3"
          >
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Tag className="h-4 w-4 text-[#0F4C5C]" /> Créer un code promotionnel
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Code</label>
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Ex: FESTIVAL20"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono uppercase"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Remise (%)</label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={promoPct}
                  onChange={(e) => setPromoPct(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Min. pax</label>
                <input
                  type="number"
                  min={1}
                  value={promoMin}
                  onChange={(e) => setPromoMin(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <input
                value={promoDesc}
                onChange={(e) => setPromoDesc(e.target.value)}
                placeholder="Offre spéciale festival..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F4C5C] py-2 text-xs font-semibold text-white hover:bg-[#0b3a47]"
            >
              Ajouter le code promo
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.promoCodes.map((p) => (
              <div key={p.code} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-[#0F4C5C]">{p.code}</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                    -{p.discountPct}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{p.description}</p>
                <div className="mt-2 text-[11px] text-slate-400">Minimum {p.minParticipants} participant(s)</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'org' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs max-w-2xl space-y-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#0F4C5C]" /> Fiche de l’organisation simulée
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nom de la structure</label>
              <input
                value={state.organization.name}
                onChange={(e) => updateOrganization({ ...state.organization, name: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Type d’opérateur</label>
              <select
                value={state.organization.type}
                onChange={(e) =>
                  updateOrganization({ ...state.organization, type: e.target.value as OrganizationType })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="agency">Agence réceptive</option>
                <option value="park">Parc touristique / naturel</option>
                <option value="museum">Musée / Site culturel</option>
                <option value="resort">Station touristique</option>
                <option value="cruise">Croisière / Fluvial</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">TVA appliquée (%)</label>
              <input
                type="number"
                value={Math.round(state.organization.taxRate * 100)}
                onChange={(e) =>
                  updateOrganization({ ...state.organization, taxRate: Number(e.target.value) / 100 })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Commission agence (%)</label>
              <input
                type="number"
                value={Math.round(state.organization.agencyCommissionRate * 100)}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    agencyCommissionRate: Number(e.target.value) / 100,
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Receipt className="h-5 w-5 text-[#0F4C5C]" /> Facturation Modulaire & Règles Fiscales
              </h3>
              <p className="text-xs text-slate-500">
                Personnalisez la numérotation, les taxes (TVA, taxe de séjour, frais de service), acomptes et moyens de paiement.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Raison sociale (Facture)</label>
              <input
                value={state.organization.billing.legalName}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, legalName: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">N° IFU / TVA / SIRET</label>
              <input
                value={state.organization.billing.taxId}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, taxId: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Adresse facturation</label>
              <input
                value={state.organization.billing.address}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, address: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Préfixe facture</label>
              <input
                value={state.organization.billing.invoicePrefix}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, invoicePrefix: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Prochain N° facture</label>
              <input
                type="number"
                min={1}
                value={state.organization.billing.nextInvoiceNumber}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, nextInvoiceNumber: Number(e.target.value) },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Délai de paiement</label>
              <select
                value={state.organization.billing.paymentTermDays}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: {
                      ...state.organization.billing,
                      paymentTermDays: Number(e.target.value) as BillingSettings['paymentTermDays'],
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <option value={0}>Comptant (à réception)</option>
                <option value={15}>15 jours net</option>
                <option value={30}>30 jours net</option>
                <option value={45}>45 jours fin de mois</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">TVA (%) — Standard 18%</label>
              <input
                type="number"
                min={0}
                max={30}
                value={Math.round(state.organization.taxRate * 100)}
                onChange={(e) =>
                  updateOrganization({ ...state.organization, taxRate: Number(e.target.value) / 100 })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Taxe de séjour / nuit / adulte (€)</label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={state.organization.billing.touristTaxPerNightEur}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, touristTaxPerNightEur: Number(e.target.value) },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Frais de service / dossier (%)</label>
              <input
                type="number"
                min={0}
                max={20}
                value={state.organization.billing.serviceFeePct}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, serviceFeePct: Number(e.target.value) },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Acompte par défaut (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={state.organization.billing.defaultDepositPct}
                onChange={(e) =>
                  updateOrganization({
                    ...state.organization,
                    billing: { ...state.organization.billing, defaultDepositPct: Number(e.target.value) },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Moyens de paiement activés</label>
              <div className="flex flex-wrap gap-3 pt-1">
                {(
                  [
                    { id: 'cash', label: 'Espèces' },
                    { id: 'card', label: 'Carte bancaire' },
                    { id: 'mobile_money', label: 'Mobile Money (MTN/Moov)' },
                    { id: 'bank_transfer', label: 'Virement bancaire' },
                  ] as const
                ).map((pm) => {
                  const enabled = state.organization.billing.enabledPaymentMethods.includes(pm.id);
                  return (
                    <label key={pm.id} className="flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => {
                          const list = enabled
                            ? state.organization.billing.enabledPaymentMethods.filter((x) => x !== pm.id)
                            : [...state.organization.billing.enabledPaymentMethods, pm.id];
                          updateOrganization({
                            ...state.organization,
                            billing: { ...state.organization.billing, enabledPaymentMethods: list },
                          });
                        }}
                      />
                      {pm.label}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mention légale / Pied de facture</label>
            <input
              value={state.organization.billing.footerNote}
              onChange={(e) =>
                updateOrganization({
                  ...state.organization,
                  billing: { ...state.organization.billing, footerNote: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {tab === 'ticketing_slots' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Ticket Categories Customization */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Ticket className="h-4 w-4 text-[#0F4C5C]" /> Tarifs & Catégories de Billetterie
            </h3>
            <div className="space-y-2">
              {state.ticketCategories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                  <input
                    value={cat.label}
                    onChange={(e) =>
                      updateTicketCategories(
                        state.ticketCategories.map((c) => (c.id === cat.id ? { ...c, label: e.target.value } : c))
                      )
                    }
                    className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 font-semibold"
                  />
                  <input
                    type="number"
                    min={0}
                    value={cat.priceEur}
                    onChange={(e) =>
                      updateTicketCategories(
                        state.ticketCategories.map((c) =>
                          c.id === cat.id ? { ...c, priceEur: Math.max(0, Number(e.target.value)) } : c
                        )
                      )
                    }
                    className="w-20 rounded border border-slate-200 bg-white px-2 py-1 font-bold"
                  />
                  <span className="text-slate-500">€</span>
                  <button
                    onClick={() => updateTicketCategories(state.ticketCategories.filter((c) => c.id !== cat.id))}
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <input
                value={newCatLabel}
                onChange={(e) => setNewCatLabel(e.target.value)}
                placeholder="Nouvelle catégorie (ex: Senior)"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
              <input
                type="number"
                min={0}
                value={newCatPrice}
                onChange={(e) => setNewCatPrice(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newCatLabel.trim()) return;
                  updateTicketCategories([
                    ...state.ticketCategories,
                    { id: `cat-${Date.now()}`, label: newCatLabel.trim(), priceEur: newCatPrice },
                  ]);
                  setNewCatLabel('');
                }}
                className="rounded-lg bg-[#0F4C5C] px-3 py-1.5 text-xs font-semibold text-white"
              >
                + Ajouter
              </button>
            </div>
          </div>

          {/* Reservation Time Slots Customization */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-[#0F4C5C]" /> Créneaux de Réservation Disponibles
            </h3>
            <div className="flex flex-wrap gap-2">
              {state.reservationSlots.map((slot) => (
                <span
                  key={slot}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-mono text-xs font-semibold text-slate-800"
                >
                  {slot}
                  <button
                    onClick={() => updateReservationSlots(state.reservationSlots.filter((s) => s !== slot))}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <input
                type="time"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newSlot || state.reservationSlots.includes(newSlot)) return;
                  updateReservationSlots([...state.reservationSlots, newSlot].sort());
                }}
                className="rounded-lg bg-[#0F4C5C] px-3 py-1.5 text-xs font-semibold text-white"
              >
                + Ajouter créneau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

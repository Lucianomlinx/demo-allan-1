import { useId, useMemo, useState, type FormEvent } from "react";
import { REGION_COORDS } from "@/components/AdminPropertyEditor";
import {
  AVAILABILITY_LABELS,
  REGION_LABELS,
  type PriceDisplayMode,
  type Property,
  type PropertyAvailability,
  type PropertySpec,
} from "@/types/property";
import {
  ArrowDownIcon,
  CloseIcon,
  EditIcon,
  MapPinIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "./Icons";

function countFilledInfoFields(property: Property): { filled: number; total: number } {
  const checks = [
    Boolean(property.code?.trim()),
    Boolean(property.builder?.trim()),
    Boolean(property.deliveryDate?.trim()),
    Boolean(property.availability),
    property.priceMode === "consulta" || property.referencePrice !== null,
    property.condoFee !== null && property.condoFee !== undefined,
    property.iptuFee !== null && property.iptuFee !== undefined,
    property.totalAreaSqm !== null && property.totalAreaSqm !== undefined,
    Boolean(property.floor?.trim()),
    Boolean(property.sunPosition?.trim()),
    Boolean(property.addressLabel?.trim()),
    Boolean(property.videoUrl?.trim()),
    (property.specs?.length ?? 0) > 0,
  ];
  return { filled: checks.filter(Boolean).length, total: checks.length };
}

type PanelProps = {
  properties: Property[];
  onSaveProperty: (updated: Property) => boolean;
  onOpenFullEditor: (property: Property) => void;
};

export function AdminPropertyInfoPanel({
  properties,
  onSaveProperty,
  onOpenFullEditor,
}: PanelProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(() => properties[0]?.id ?? "");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter((item) =>
      [item.title, item.code ?? "", item.builder ?? "", item.neighborhoodLabel]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [properties, search]);

  const selected =
    properties.find((item) => item.id === selectedId) ?? filtered[0] ?? properties[0] ?? null;

  if (properties.length === 0) {
    return (
      <div className="rounded-[4px] border border-border bg-surface p-8 text-center text-[0.92rem] text-text-muted">
        Cadastre um imóvel primeiro na aba <strong className="text-primary">Imóveis</strong> para
        gerenciar as informações detalhadas aqui.
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
      {/* Seletor compacto no celular/tablet para evitar rolagem longa */}
      <div className="rounded-[4px] border border-border bg-surface p-4 lg:hidden">
        <label
          htmlFor="info-select-mobile"
          className="caption-label block text-[0.6875rem] text-accent-ink"
        >
          Imóvel selecionado
        </label>
        <div className="relative mt-1.5">
          <select
            id="info-select-mobile"
            value={selected?.id ?? ""}
            onChange={(event) => setSelectedId(event.target.value)}
            className="field field-compact appearance-none pr-9"
          >
            {properties.map((item) => {
              const progress = countFilledInfoFields(item);
              const prefix = item.code ? `${item.code} · ` : "";
              return (
                <option key={item.id} value={item.id}>
                  {prefix}
                  {item.title} ({progress.filled}/{progress.total})
                </option>
              );
            })}
          </select>
          <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted" />
        </div>
      </div>

      {/* Seletor lateral de imóveis (computador) */}
      <aside className="hidden rounded-[4px] border border-border bg-surface p-4 lg:sticky lg:top-24 lg:col-span-4 lg:block">
        <p className="text-[0.7rem] font-semibold tracking-[0.16em] text-text-muted uppercase">
          Escolha um imóvel
        </p>

        <div className="relative mt-2.5">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <label htmlFor="info-busca-imovel" className="sr-only">
            Filtrar imóvel
          </label>
          <input
            id="info-busca-imovel"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filtrar por nome ou código..."
            className="field field-compact pl-9 text-[0.84rem]"
          />
        </div>

        <ul className="mt-3 max-h-[26rem] space-y-2 overflow-y-auto pr-1">
          {filtered.map((item) => {
            const active = selected?.id === item.id;
            const progress = countFilledInfoFields(item);
            const percent = Math.round((progress.filled / progress.total) * 100);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full cursor-pointer rounded-[4px] border p-3 text-left transition ${
                    active
                      ? "border-primary bg-primary text-white shadow-sm"
                      : "border-border bg-background/60 text-text-primary hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[0.68rem]">
                    <span
                      className={`truncate font-medium uppercase ${
                        active ? "text-accent" : "text-text-muted"
                      }`}
                    >
                      {item.code || REGION_LABELS[item.region].split("·")[0].trim()}
                    </span>
                    <span className={active ? "text-white/80" : "text-text-muted"}>
                      {progress.filled}/{progress.total}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[0.88rem] font-medium">{item.title}</p>
                  <div
                    aria-hidden="true"
                    className={`mt-2 h-1 w-full overflow-hidden rounded-[4px] ${
                      active ? "bg-white/20" : "bg-border"
                    }`}
                  >
                    <div
                      style={{ width: `${percent}%` }}
                      className={`h-full rounded-[4px] ${active ? "bg-accent" : "bg-primary"}`}
                    />
                  </div>
                </button>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="py-6 text-center text-[0.82rem] text-text-muted">
              Nenhum imóvel encontrado.
            </li>
          )}
        </ul>
      </aside>

      {/* Editor rápido de informações */}
      <div className="min-w-0 lg:col-span-8">
        {selected && (
          <PropertyInfoForm
            key={`${selected.id}-${selected.updatedAt}-${selected.code ?? ""}-${selected.condoFee ?? ""}-${selected.iptuFee ?? ""}-${selected.specs?.length ?? 0}-${selected.differentials.length}`}
            property={selected}
            onSave={onSaveProperty}
            onOpenFullEditor={() => onOpenFullEditor(selected)}
          />
        )}
      </div>
    </div>
  );
}

function PropertyInfoForm({
  property,
  onSave,
  onOpenFullEditor,
}: {
  property: Property;
  onSave: (updated: Property) => boolean;
  onOpenFullEditor: () => void;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [code, setCode] = useState(property.code ?? "");
  const [builder, setBuilder] = useState(property.builder ?? "");
  const [stageLabel, setStageLabel] = useState(property.stageLabel);
  const [deliveryDate, setDeliveryDate] = useState(property.deliveryDate ?? "");
  const [availability, setAvailability] = useState<PropertyAvailability | "">(
    property.availability ?? "",
  );
  const [priceMode, setPriceMode] = useState<PriceDisplayMode>(property.priceMode);
  const [referencePrice, setReferencePrice] = useState(
    property.referencePrice !== null ? String(property.referencePrice) : "",
  );
  const [condoFee, setCondoFee] = useState(
    property.condoFee !== null && property.condoFee !== undefined ? String(property.condoFee) : "",
  );
  const [iptuFee, setIptuFee] = useState(
    property.iptuFee !== null && property.iptuFee !== undefined ? String(property.iptuFee) : "",
  );

  const [areaSqm, setAreaSqm] = useState(String(property.areaSqm));
  const [totalAreaSqm, setTotalAreaSqm] = useState(
    property.totalAreaSqm !== null && property.totalAreaSqm !== undefined
      ? String(property.totalAreaSqm)
      : "",
  );
  const [bedrooms, setBedrooms] = useState(String(property.bedrooms));
  const [suites, setSuites] = useState(String(property.suites));
  const [bathrooms, setBathrooms] = useState(String(property.bathrooms));
  const [parking, setParking] = useState(String(property.parking));
  const [floor, setFloor] = useState(property.floor ?? "");
  const [sunPosition, setSunPosition] = useState(property.sunPosition ?? "");

  const [neighborhoodLabel, setNeighborhoodLabel] = useState(property.neighborhoodLabel);
  const [cityLabel, setCityLabel] = useState(property.cityLabel);
  const [addressLabel, setAddressLabel] = useState(property.addressLabel);
  const [mapLabel, setMapLabel] = useState(property.map.label);
  const [mapLat, setMapLat] = useState(String(property.map.lat));
  const [mapLng, setMapLng] = useState(String(property.map.lng));

  const [differentials, setDifferentials] = useState<string[]>(property.differentials);
  const [newDiff, setNewDiff] = useState("");
  const [specs, setSpecs] = useState<PropertySpec[]>(property.specs ?? []);
  const [internalNotes, setInternalNotes] = useState(property.internalNotes ?? "");
  const [error, setError] = useState<string | null>(null);

  function addSpec() {
    setSpecs((previous) => [
      ...previous,
      { id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label: "", value: "" },
    ]);
  }

  function addDiff() {
    const clean = newDiff.trim();
    if (!clean) return;
    setDifferentials((previous) => [...previous, clean]);
    setNewDiff("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!neighborhoodLabel.trim()) {
      setError("Informe o bairro ou referência de localização.");
      return;
    }

    const parsedArea = Number(areaSqm);
    if (!Number.isFinite(parsedArea) || parsedArea <= 0) {
      setError("A área privativa deve ser maior que zero.");
      return;
    }

    let parsedPrice: number | null = null;
    if (priceMode !== "consulta") {
      const numeric = Number(referencePrice.replace(/[^\d]/g, ""));
      if (!referencePrice.trim() || !Number.isFinite(numeric) || numeric <= 0) {
        setError("Informe um valor de referência válido ou selecione 'Sob consulta'.");
        return;
      }
      parsedPrice = numeric;
    }

    const parsedLat = Number(mapLat.replace(",", "."));
    const parsedLng = Number(mapLng.replace(",", "."));
    if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
      setError("Revise a latitude e a longitude do mapa.");
      return;
    }

    const parsedCondo = condoFee.trim() ? Number(condoFee.replace(/[^\d]/g, "")) : null;
    const parsedIptu = iptuFee.trim() ? Number(iptuFee.replace(/[^\d]/g, "")) : null;
    const parsedTotal = totalAreaSqm.trim() ? Math.round(Number(totalAreaSqm)) : null;

    if (parsedTotal !== null && (!Number.isFinite(parsedTotal) || parsedTotal <= 0)) {
      setError("A área total deve ser maior que zero ou ficar em branco.");
      return;
    }

    const cleanSpecs = specs
      .map((item) => ({ ...item, label: item.label.trim(), value: item.value.trim() }))
      .filter((item) => item.label && item.value);

    const pendingDiff = newDiff.trim();
    const cleanDiffs = (pendingDiff ? [...differentials, pendingDiff] : differentials)
      .map((item) => item.trim())
      .filter(Boolean);

    const ok = onSave({
      ...property,
      code: code.trim() || undefined,
      builder: builder.trim() || undefined,
      stageLabel: stageLabel.trim() || "Consultar",
      deliveryDate: deliveryDate.trim() || undefined,
      availability: availability || undefined,
      priceMode,
      referencePrice: parsedPrice,
      condoFee: parsedCondo !== null && Number.isFinite(parsedCondo) ? parsedCondo : null,
      iptuFee: parsedIptu !== null && Number.isFinite(parsedIptu) ? parsedIptu : null,
      areaSqm: Math.round(parsedArea),
      totalAreaSqm: parsedTotal,
      bedrooms: Math.max(0, Number(bedrooms) || 0),
      suites: Math.max(0, Number(suites) || 0),
      bathrooms: Math.max(0, Number(bathrooms) || 0),
      parking: Math.max(0, Number(parking) || 0),
      floor: floor.trim() || undefined,
      sunPosition: sunPosition.trim() || undefined,
      neighborhoodLabel: neighborhoodLabel.trim(),
      cityLabel: cityLabel.trim() || property.cityLabel,
      addressLabel: addressLabel.trim() || property.addressLabel,
      map: {
        ...property.map,
        lat: parsedLat,
        lng: parsedLng,
        label: mapLabel.trim() || property.map.label,
      },
      differentials: cleanDiffs,
      specs: cleanSpecs.length > 0 ? cleanSpecs : undefined,
      internalNotes: internalNotes.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    if (ok) {
      setNewDiff("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-w-0 space-y-6 rounded-[4px] border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-accent-ink uppercase">
            Informações do imóvel
          </p>
          <h2 className="mt-1 font-display text-[1.75rem] leading-tight text-primary">
            {property.title}
          </h2>
          <p className="mt-1 text-[0.78rem] text-text-muted">
            Edite valores, encargos, medidas, endereço, diferenciais e ficha técnica.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFullEditor}
          className="inline-flex min-h-[40px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-border bg-background px-4 py-2 text-[0.78rem] font-semibold text-primary hover:border-primary sm:w-auto"
        >
          <EditIcon className="h-3.5 w-3.5 shrink-0" />
          Abrir ficha completa (fotos e textos)
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-[4px] border border-accent-ink/60 bg-background px-4 py-3 text-[0.84rem] font-medium text-accent-ink"
        >
          {error}
        </p>
      )}

      {/* Comercial */}
      <div>
        <h3 className="text-[0.82rem] font-semibold text-primary">Dados comerciais</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor={`${id}-code`} className="block text-[0.74rem] text-text-muted">
              Código
            </label>
            <input
              id={`${id}-code`}
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Ex.: AS-101"
              className="field field-compact mt-1"
            />
          </div>
          <div>
            <label htmlFor={`${id}-builder`} className="block text-[0.74rem] text-text-muted">
              Construtora
            </label>
            <input
              id={`${id}-builder`}
              type="text"
              value={builder}
              onChange={(event) => setBuilder(event.target.value)}
              placeholder="Ex.: Moura Dubeux"
              className="field field-compact mt-1"
            />
          </div>
          <div>
            <label htmlFor={`${id}-avail`} className="block text-[0.74rem] text-text-muted">
              Disponibilidade
            </label>
            <div className="relative mt-1">
              <select
                id={`${id}-avail`}
                value={availability}
                onChange={(event) => setAvailability(event.target.value as PropertyAvailability | "")}
                className="field field-compact appearance-none pr-8"
              >
                <option value="">Não informada</option>
                {(Object.keys(AVAILABILITY_LABELS) as PropertyAvailability[]).map((key) => (
                  <option key={key} value={key}>
                    {AVAILABILITY_LABELS[key]}
                  </option>
                ))}
              </select>
              <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            </div>
          </div>
          <div>
            <label htmlFor={`${id}-stage`} className="block text-[0.74rem] text-text-muted">
              Estágio da obra
            </label>
            <input
              id={`${id}-stage`}
              type="text"
              value={stageLabel}
              onChange={(event) => setStageLabel(event.target.value)}
              className="field field-compact mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-delivery`} className="block text-[0.74rem] text-text-muted">
              Previsão de entrega
            </label>
            <input
              id={`${id}-delivery`}
              type="text"
              value={deliveryDate}
              onChange={(event) => setDeliveryDate(event.target.value)}
              placeholder="Ex.: Pronto para morar ou Dezembro/2027"
              className="field field-compact mt-1"
            />
          </div>
        </div>
      </div>

      {/* Financeiro */}
      <div className="border-t border-border pt-5">
        <h3 className="text-[0.82rem] font-semibold text-primary">Valores e encargos</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor={`${id}-pmode`} className="block text-[0.74rem] text-text-muted">
              Modo de preço
            </label>
            <div className="relative mt-1">
              <select
                id={`${id}-pmode`}
                value={priceMode}
                onChange={(event) => setPriceMode(event.target.value as PriceDisplayMode)}
                className="field field-compact appearance-none pr-8"
              >
                <option value="ilustrativo">Ilustrativo</option>
                <option value="consulta">Sob consulta</option>
                <option value="confirmado">Referência real</option>
              </select>
              <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            </div>
          </div>
          <div>
            <label htmlFor={`${id}-price`} className="block text-[0.74rem] text-text-muted">
              Valor (R$)
            </label>
            <input
              id={`${id}-price`}
              type="text"
              inputMode="numeric"
              disabled={priceMode === "consulta"}
              value={priceMode === "consulta" ? "" : referencePrice}
              onChange={(event) => setReferencePrice(event.target.value)}
              placeholder={priceMode === "consulta" ? "Sob consulta" : "950000"}
              className="field field-compact mt-1 disabled:opacity-55"
            />
          </div>
          <div>
            <label htmlFor={`${id}-condo`} className="block text-[0.74rem] text-text-muted">
              Condomínio (R$/mês)
            </label>
            <input
              id={`${id}-condo`}
              type="text"
              inputMode="numeric"
              value={condoFee}
              onChange={(event) => setCondoFee(event.target.value)}
              placeholder="Opcional"
              className="field field-compact mt-1"
            />
          </div>
          <div>
            <label htmlFor={`${id}-iptu`} className="block text-[0.74rem] text-text-muted">
              IPTU anual (R$)
            </label>
            <input
              id={`${id}-iptu`}
              type="text"
              inputMode="numeric"
              value={iptuFee}
              onChange={(event) => setIptuFee(event.target.value)}
              placeholder="Opcional"
              className="field field-compact mt-1"
            />
          </div>
        </div>
      </div>

      {/* Medidas */}
      <div className="border-t border-border pt-5">
        <h3 className="text-[0.82rem] font-semibold text-primary">Medidas e características</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SmallNumber id={`${id}-area`} label="Área privativa (m²)" value={areaSqm} onChange={setAreaSqm} />
          <SmallNumber id={`${id}-tarea`} label="Área total (m²)" value={totalAreaSqm} onChange={setTotalAreaSqm} />
          <SmallNumber id={`${id}-bed`} label="Quartos" value={bedrooms} onChange={setBedrooms} />
          <SmallNumber id={`${id}-sui`} label="Suítes" value={suites} onChange={setSuites} />
          <SmallNumber id={`${id}-bat`} label="Banheiros" value={bathrooms} onChange={setBathrooms} />
          <SmallNumber id={`${id}-car`} label="Vagas" value={parking} onChange={setParking} />
          <div>
            <label htmlFor={`${id}-floor`} className="block text-[0.74rem] text-text-muted">
              Andar
            </label>
            <input
              id={`${id}-floor`}
              type="text"
              value={floor}
              onChange={(event) => setFloor(event.target.value)}
              placeholder="Ex.: 10º andar"
              className="field field-compact mt-1"
            />
          </div>
          <div>
            <label htmlFor={`${id}-sun`} className="block text-[0.74rem] text-text-muted">
              Posição solar
            </label>
            <input
              id={`${id}-sun`}
              type="text"
              value={sunPosition}
              onChange={(event) => setSunPosition(event.target.value)}
              placeholder="Ex.: Nascente"
              className="field field-compact mt-1"
            />
          </div>
        </div>
      </div>

      {/* Localização */}
      <div className="border-t border-border pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[0.82rem] font-semibold text-primary">Endereço e mapa</h3>
          <button
            type="button"
            onClick={() => {
              const coords = REGION_COORDS[property.region];
              setMapLat(String(coords.lat));
              setMapLng(String(coords.lng));
              setMapLabel(coords.label);
            }}
            className="inline-flex cursor-pointer items-center gap-1 text-[0.74rem] font-medium text-accent-ink underline underline-offset-4 hover:text-primary"
          >
            <MapPinIcon className="h-3.5 w-3.5" />
            Restaurar ponto da região
          </button>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-neigh`} className="block text-[0.74rem] text-text-muted">
              Bairro / referência
            </label>
            <input
              id={`${id}-neigh`}
              type="text"
              value={neighborhoodLabel}
              onChange={(event) => setNeighborhoodLabel(event.target.value)}
              className="field field-compact mt-1"
            />
          </div>
          <div>
            <label htmlFor={`${id}-city`} className="block text-[0.74rem] text-text-muted">
              Cidade / Estado
            </label>
            <input
              id={`${id}-city`}
              type="text"
              value={cityLabel}
              onChange={(event) => setCityLabel(event.target.value)}
              className="field field-compact mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-addr`} className="block text-[0.74rem] text-text-muted">
              Endereço exibido na ficha
            </label>
            <input
              id={`${id}-addr`}
              type="text"
              value={addressLabel}
              onChange={(event) => setAddressLabel(event.target.value)}
              className="field field-compact mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-mlabel`} className="block text-[0.74rem] text-text-muted">
              Legenda do mapa
            </label>
            <input
              id={`${id}-mlabel`}
              type="text"
              value={mapLabel}
              onChange={(event) => setMapLabel(event.target.value)}
              className="field field-compact mt-1"
            />
          </div>
          <div>
            <label htmlFor={`${id}-lat`} className="block text-[0.74rem] text-text-muted">
              Latitude
            </label>
            <input
              id={`${id}-lat`}
              type="text"
              inputMode="decimal"
              value={mapLat}
              onChange={(event) => setMapLat(event.target.value)}
              className="field field-compact mt-1"
            />
          </div>
          <div>
            <label htmlFor={`${id}-lng`} className="block text-[0.74rem] text-text-muted">
              Longitude
            </label>
            <input
              id={`${id}-lng`}
              type="text"
              inputMode="decimal"
              value={mapLng}
              onChange={(event) => setMapLng(event.target.value)}
              className="field field-compact mt-1"
            />
          </div>
        </div>
      </div>

      {/* Diferenciais */}
      <div className="border-t border-border pt-5">
        <h3 className="text-[0.82rem] font-semibold text-primary">
          Diferenciais ({differentials.length})
        </h3>
        <div className="mt-2.5 flex flex-col gap-2 min-[380px]:flex-row">
          <input
            type="text"
            value={newDiff}
            onChange={(event) => setNewDiff(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addDiff();
              }
            }}
            placeholder="Adicionar diferencial (ex.: Gerador total)"
            aria-label="Novo diferencial"
            className="field field-compact min-w-0 flex-1"
          />
          <button
            type="button"
            onClick={addDiff}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[4px] bg-primary px-4 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover sm:min-h-[42px]"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Incluir
          </button>
        </div>
        {differentials.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {differentials.map((item, index) => (
              <li
                key={`${item}-${index}`}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-background px-3 py-1 text-[0.76rem] text-text-primary"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDifferentials((previous) => previous.filter((_, i) => i !== index))
                  }
                  aria-label={`Remover ${item}`}
                  className="cursor-pointer text-text-muted hover:text-accent-ink"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Ficha técnica personalizada */}
      <div className="border-t border-border pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[0.82rem] font-semibold text-primary">
            Ficha técnica personalizada ({specs.length})
          </h3>
          <button
            type="button"
            onClick={addSpec}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-primary/20 bg-background px-3 py-1 text-[0.74rem] font-medium text-primary hover:border-primary"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Adicionar linha
          </button>
        </div>
        {specs.length > 0 ? (
          <div className="mt-3 space-y-2">
            {specs.map((spec, index) => (
              <div key={spec.id} className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={spec.label}
                  onChange={(event) =>
                    setSpecs((previous) =>
                      previous.map((row, i) =>
                        i === index ? { ...row, label: event.target.value } : row,
                      ),
                    )
                  }
                  placeholder="Item (ex.: Torres)"
                  aria-label={`Item da ficha ${index + 1}`}
                  className="field field-compact sm:col-span-5"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(event) =>
                    setSpecs((previous) =>
                      previous.map((row, i) =>
                        i === index ? { ...row, value: event.target.value } : row,
                      ),
                    )
                  }
                  placeholder="Valor (ex.: 2 torres)"
                  aria-label={`Valor da ficha ${index + 1}`}
                  className="field field-compact sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() => setSpecs((previous) => previous.filter((_, i) => i !== index))}
                  aria-label={`Remover linha ${index + 1}`}
                  className="inline-flex h-[40px] cursor-pointer items-center justify-center rounded-[4px] border border-border bg-background text-accent-ink hover:border-accent-ink sm:col-span-1"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[0.78rem] text-text-muted">
            Sem linhas extras. Use o botão acima para incluir detalhes como torres, elevadores ou
            unidades por andar.
          </p>
        )}
      </div>

      {/* Anotação interna */}
      <div className="border-t border-border pt-5">
        <label htmlFor={`${id}-notes`} className="block text-[0.82rem] font-semibold text-primary">
          Anotação interna (privada)
        </label>
        <textarea
          id={`${id}-notes`}
          rows={2}
          value={internalNotes}
          onChange={(event) => setInternalNotes(event.target.value)}
          placeholder="Visível apenas no painel /admin."
          className="field field-compact mt-2 resize-y"
        />
      </div>

      <div className="flex items-center justify-end border-t border-border pt-5">
        <button
          type="submit"
          className="btn-primary w-full sm:w-auto"
        >
          Salvar informações deste imóvel
        </button>
      </div>
    </form>
  );
}

function SmallNumber({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.74rem] text-text-muted">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field field-compact mt-1"
      />
    </div>
  );
}

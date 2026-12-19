import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { slugify } from "@/lib/format";
import { compressImageFile, resolveVideoEmbed, STOCK_LIBRARY } from "@/lib/media";
import {
  AVAILABILITY_LABELS,
  CATEGORY_LABELS,
  PURPOSE_LABELS,
  REGION_LABELS,
  TYPE_LABELS,
  type PriceDisplayMode,
  type Property,
  type PropertyAvailability,
  type PropertyCategory,
  type PropertyMedia,
  type PropertyPurpose,
  type PropertyRegion,
  type PropertySpec,
  type PropertyStatus,
  type PropertyType,
} from "@/types/property";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ImageIcon,
  MapPinIcon,
  PlusIcon,
  StarIcon,
  TrashIcon,
  UploadIcon,
} from "./Icons";

export const REGION_COORDS: Record<
  PropertyRegion,
  { lat: number; lng: number; zoom: number; label: string }
> = {
  "recife-zona-sul": {
    lat: -8.1205,
    lng: -34.8992,
    zoom: 13,
    label: "Região aproximada: Zona Sul do Recife/PE",
  },
  "recife-zona-norte": {
    lat: -8.0315,
    lng: -34.9186,
    zoom: 13,
    label: "Região aproximada: Zona Norte do Recife/PE",
  },
  "litoral-sul-pe": {
    lat: -8.5048,
    lng: -35.0022,
    zoom: 12,
    label: "Região aproximada: Litoral Sul de Pernambuco",
  },
};

export function createEmptyProperty(): Property {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: `imovel-${Date.now()}`,
    slug: "",
    title: "",
    subtitle: "",
    isDemo: true,
    status: "publicado",
    featured: false,
    purpose: "morar",
    type: "apartamento",
    category: "lancamento",
    region: "recife-zona-sul",
    neighborhoodLabel: "",
    cityLabel: "Recife/PE",
    addressLabel: "Endereço informado no atendimento",
    priceMode: "ilustrativo",
    referencePrice: null,
    areaSqm: 70,
    bedrooms: 2,
    suites: 1,
    bathrooms: 2,
    parking: 1,
    stageLabel: "Em lançamento",
    shortDescription: "",
    description: [""],
    differentials: [],
    media: [],
    videoUrl: "",
    map: { ...REGION_COORDS["recife-zona-sul"] },
    updatedAt: today,
    code: "",
    builder: "",
    deliveryDate: "",
    availability: "sob-consulta",
    condoFee: null,
    iptuFee: null,
    totalAreaSqm: null,
    floor: "",
    sunPosition: "",
    specs: [],
    internalNotes: "",
  };
}

type EditorProps = {
  initial: Property;
  isNew: boolean;
  existingSlugs: string[];
  focusSection?: "top" | "media";
  onSave: (property: Property) => void;
  onCancel: () => void;
};

export function AdminPropertyEditor({
  initial,
  isNew,
  existingSlugs,
  focusSection = "top",
  onSave,
  onCancel,
}: EditorProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const mediaSectionRef = useRef<HTMLDivElement>(null);

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew && Boolean(initial.slug));
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [code, setCode] = useState(initial.code ?? "");
  const [builder, setBuilder] = useState(initial.builder ?? "");
  const [deliveryDate, setDeliveryDate] = useState(initial.deliveryDate ?? "");
  const [availability, setAvailability] = useState<PropertyAvailability | "">(
    initial.availability ?? "",
  );
  const [isDemo, setIsDemo] = useState(initial.isDemo);
  const [status, setStatus] = useState<PropertyStatus>(initial.status);
  const [featured, setFeatured] = useState(initial.featured);
  const [purpose, setPurpose] = useState<PropertyPurpose>(initial.purpose);
  const [type, setType] = useState<PropertyType>(initial.type);
  const [category, setCategory] = useState<PropertyCategory>(initial.category);
  const [region, setRegion] = useState<PropertyRegion>(initial.region);
  const [neighborhoodLabel, setNeighborhoodLabel] = useState(initial.neighborhoodLabel);
  const [cityLabel, setCityLabel] = useState(initial.cityLabel);
  const [addressLabel, setAddressLabel] = useState(initial.addressLabel);
  const [mapLabel, setMapLabel] = useState(initial.map.label);
  const [mapLat, setMapLat] = useState(String(initial.map.lat));
  const [mapLng, setMapLng] = useState(String(initial.map.lng));
  const [mapZoom, setMapZoom] = useState(String(initial.map.zoom));

  const [stageLabel, setStageLabel] = useState(initial.stageLabel);
  const [priceMode, setPriceMode] = useState<PriceDisplayMode>(initial.priceMode);
  const [priceInput, setPriceInput] = useState(
    initial.referencePrice !== null ? String(initial.referencePrice) : "",
  );
  const [condoFee, setCondoFee] = useState(
    initial.condoFee !== null && initial.condoFee !== undefined ? String(initial.condoFee) : "",
  );
  const [iptuFee, setIptuFee] = useState(
    initial.iptuFee !== null && initial.iptuFee !== undefined ? String(initial.iptuFee) : "",
  );

  const [areaSqm, setAreaSqm] = useState(String(initial.areaSqm));
  const [totalAreaSqm, setTotalAreaSqm] = useState(
    initial.totalAreaSqm !== null && initial.totalAreaSqm !== undefined
      ? String(initial.totalAreaSqm)
      : "",
  );
  const [bedrooms, setBedrooms] = useState(String(initial.bedrooms));
  const [suites, setSuites] = useState(String(initial.suites));
  const [bathrooms, setBathrooms] = useState(String(initial.bathrooms));
  const [parking, setParking] = useState(String(initial.parking));
  const [floor, setFloor] = useState(initial.floor ?? "");
  const [sunPosition, setSunPosition] = useState(initial.sunPosition ?? "");

  const [shortDescription, setShortDescription] = useState(initial.shortDescription);
  const [descriptionText, setDescriptionText] = useState(initial.description.join("\n\n"));
  const [differentials, setDifferentials] = useState<string[]>(initial.differentials);
  const [newDiff, setNewDiff] = useState("");
  const [specs, setSpecs] = useState<PropertySpec[]>(initial.specs ?? []);
  const [videoUrl, setVideoUrl] = useState(initial.videoUrl ?? "");
  const [internalNotes, setInternalNotes] = useState(initial.internalNotes ?? "");

  const [media, setMedia] = useState<PropertyMedia[]>(initial.media);
  const [uploading, setUploading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (focusSection === "media" && mediaSectionRef.current) {
      window.requestAnimationFrame(() => {
        mediaSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [focusSection]);

  function markDirty() {
    if (!dirty) setDirty(true);
  }

  function handleTitleChange(value: string) {
    markDirty();
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  function applyRegionCoords(targetRegion: PropertyRegion) {
    markDirty();
    const coords = REGION_COORDS[targetRegion];
    setMapLat(String(coords.lat));
    setMapLng(String(coords.lng));
    setMapZoom(String(coords.zoom));
    setMapLabel(coords.label);
    setCityLabel(targetRegion === "litoral-sul-pe" ? "Litoral Sul/PE" : "Recife/PE");
  }

  function handleAddDifferential() {
    const clean = newDiff.trim();
    if (!clean) return;
    markDirty();
    setDifferentials((previous) => [...previous, clean]);
    setNewDiff("");
  }

  function handleRemoveDifferential(index: number) {
    markDirty();
    setDifferentials((previous) => previous.filter((_, i) => i !== index));
  }

  function handleAddSpec() {
    markDirty();
    setSpecs((previous) => [
      ...previous,
      { id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label: "", value: "" },
    ]);
  }

  function handleUpdateSpec(index: number, field: "label" | "value", value: string) {
    markDirty();
    setSpecs((previous) =>
      previous.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  function handleRemoveSpec(index: number) {
    markDirty();
    setSpecs((previous) => previous.filter((_, i) => i !== index));
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setMediaError(null);
    setUploading(true);

    try {
      const added: PropertyMedia[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const dataUrl = await compressImageFile(file);
        const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        added.push({
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          src: dataUrl,
          alt: cleanName || `Foto de ${title || "imóvel"}`,
          caption: cleanName || "Imagem enviada",
          isUploaded: true,
        });
      }
      markDirty();
      setMedia((previous) => [...previous, ...added]);
    } catch (error) {
      setMediaError(
        error instanceof Error ? error.message : "Não foi possível processar a imagem enviada.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function addFromLibrary(item: (typeof STOCK_LIBRARY)[number]) {
    markDirty();
    setMedia((previous) => [
      ...previous,
      {
        id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        src: item.src,
        alt: item.alt,
        caption: item.label,
      },
    ]);
    setShowLibrary(false);
  }

  function moveMedia(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= media.length) return;
    markDirty();
    setMedia((previous) => {
      const copy = [...previous];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }

  function makeCover(index: number) {
    if (index === 0) return;
    markDirty();
    setMedia((previous) => {
      const copy = [...previous];
      const [chosen] = copy.splice(index, 1);
      copy.unshift(chosen);
      return copy;
    });
  }

  function updateMediaField(index: number, field: "alt" | "caption", value: string) {
    markDirty();
    setMedia((previous) =>
      previous.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  function removeMedia(index: number) {
    markDirty();
    setMedia((previous) => previous.filter((_, i) => i !== index));
  }

  function parseOptionalMoney(raw: string): number | null | "invalid" {
    const cleaned = raw.trim();
    if (!cleaned) return null;
    const numeric = Number(cleaned.replace(/[^\d]/g, ""));
    if (!Number.isFinite(numeric) || numeric < 0) return "invalid";
    return numeric;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError("Informe o título do imóvel.");
      return;
    }

    const cleanSlug = slugify(slug || cleanTitle);
    if (!cleanSlug) {
      setFormError("Não foi possível gerar um identificador válido a partir do título.");
      return;
    }

    if (existingSlugs.includes(cleanSlug)) {
      setFormError("Já existe outro imóvel usando este mesmo endereço. Ajuste o identificador.");
      return;
    }

    if (!neighborhoodLabel.trim()) {
      setFormError("Informe o bairro ou faixa de localização aproximada.");
      return;
    }

    const parsedArea = Number(areaSqm);
    if (!Number.isFinite(parsedArea) || parsedArea <= 0) {
      setFormError("Informe uma área privativa em metros quadrados maior que zero.");
      return;
    }

    let parsedTotalArea: number | null = null;
    if (totalAreaSqm.trim()) {
      const value = Number(totalAreaSqm);
      if (!Number.isFinite(value) || value <= 0) {
        setFormError("Informe uma área total válida ou deixe o campo em branco.");
        return;
      }
      parsedTotalArea = Math.round(value);
    }

    let parsedPrice: number | null = null;
    if (priceMode !== "consulta") {
      if (priceInput.trim()) {
        const numeric = Number(priceInput.replace(/[^\d]/g, ""));
        if (!Number.isFinite(numeric) || numeric <= 0) {
          setFormError("Informe um valor numérico válido ou escolha 'Sob consulta'.");
          return;
        }
        parsedPrice = numeric;
      } else {
        setFormError("Preencha o valor de referência ou mude o modo para 'Sob consulta'.");
        return;
      }
    }

    const parsedCondo = parseOptionalMoney(condoFee);
    if (parsedCondo === "invalid") {
      setFormError("Informe um valor de condomínio válido ou deixe em branco.");
      return;
    }

    const parsedIptu = parseOptionalMoney(iptuFee);
    if (parsedIptu === "invalid") {
      setFormError("Informe um valor de IPTU anual válido ou deixe em branco.");
      return;
    }

    const parsedLat = Number(mapLat.replace(",", "."));
    const parsedLng = Number(mapLng.replace(",", "."));
    const parsedZoom = Number(mapZoom);
    if (
      !Number.isFinite(parsedLat) ||
      parsedLat < -90 ||
      parsedLat > 90 ||
      !Number.isFinite(parsedLng) ||
      parsedLng < -180 ||
      parsedLng > 180
    ) {
      setFormError(
        "As coordenadas do mapa parecem inválidas. Use o botão 'Usar centro da região' ou revise latitude e longitude.",
      );
      return;
    }

    if (videoUrl.trim() && resolveVideoEmbed(videoUrl).kind === "invalid") {
      setFormError("Use um endereço HTTPS válido do YouTube ou Vimeo para o vídeo.");
      return;
    }

    const paragraphs = descriptionText
      .split(/\n{2,}/)
      .map((line) => line.trim())
      .filter(Boolean);

    const pendingDiff = newDiff.trim();
    const finalDiffs = pendingDiff ? [...differentials, pendingDiff] : differentials;
    const cleanDiffs = finalDiffs.map((line) => line.trim()).filter(Boolean);

    const cleanSpecs = specs
      .map((spec) => ({ ...spec, label: spec.label.trim(), value: spec.value.trim() }))
      .filter((spec) => spec.label && spec.value);

    const fallbackCoords = REGION_COORDS[region];

    onSave({
      ...initial,
      title: cleanTitle,
      slug: cleanSlug,
      subtitle: subtitle.trim() || "Apresentação do imóvel",
      code: code.trim() || undefined,
      builder: builder.trim() || undefined,
      deliveryDate: deliveryDate.trim() || undefined,
      availability: availability || undefined,
      isDemo,
      status,
      featured,
      purpose,
      type,
      category,
      region,
      neighborhoodLabel: neighborhoodLabel.trim(),
      cityLabel:
        cityLabel.trim() || (region === "litoral-sul-pe" ? "Litoral Sul/PE" : "Recife/PE"),
      addressLabel:
        addressLabel.trim() || `${neighborhoodLabel.trim()} · ${REGION_LABELS[region]}`,
      priceMode,
      referencePrice: parsedPrice,
      condoFee: parsedCondo,
      iptuFee: parsedIptu,
      areaSqm: Math.round(parsedArea),
      totalAreaSqm: parsedTotalArea,
      bedrooms: Math.max(0, Number(bedrooms) || 0),
      suites: Math.max(0, Number(suites) || 0),
      bathrooms: Math.max(0, Number(bathrooms) || 0),
      parking: Math.max(0, Number(parking) || 0),
      floor: floor.trim() || undefined,
      sunPosition: sunPosition.trim() || undefined,
      stageLabel: stageLabel.trim() || "Consultar",
      shortDescription:
        shortDescription.trim() || paragraphs[0] || "Detalhes disponíveis no atendimento.",
      description: paragraphs.length > 0 ? paragraphs : ["Detalhes disponíveis no atendimento."],
      differentials: cleanDiffs,
      specs: cleanSpecs.length > 0 ? cleanSpecs : undefined,
      media,
      videoUrl: videoUrl.trim(),
      map: {
        lat: parsedLat,
        lng: parsedLng,
        zoom: Number.isFinite(parsedZoom)
          ? Math.min(18, Math.max(8, Math.round(parsedZoom)))
          : fallbackCoords.zoom,
        label: mapLabel.trim() || `${fallbackCoords.label}${isDemo ? " (endereço ilustrativo)" : ""}`,
      },
      internalNotes: internalNotes.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-w-0 space-y-8 rounded-[4px] border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[0.8rem] font-semibold text-text-muted hover:text-primary"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Voltar para a lista
          </button>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-[clamp(1.5rem,6vw,1.9rem)] leading-tight font-semibold text-primary">
              {isNew ? "Cadastrar novo imóvel" : "Editar imóvel"}
            </h2>
            {dirty && (
              <span className="rounded-[4px] bg-background px-2.5 py-1 text-[0.66rem] font-semibold tracking-[0.1em] text-accent-ink uppercase">
                Alterações não salvas
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] cursor-pointer rounded-[4px] border border-border px-4 py-2 text-[0.84rem] font-semibold text-primary hover:border-primary sm:px-5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[42px] cursor-pointer rounded-[4px] bg-primary px-4 py-2 text-[0.84rem] font-semibold text-white shadow-sm hover:bg-primary-hover sm:px-6"
          >
            {isNew ? "Criar imóvel" : "Salvar alterações"}
          </button>
        </div>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-[4px] border border-accent-ink/60 bg-background px-4 py-3 text-[0.86rem] font-medium text-accent-ink"
        >
          {formError}
        </p>
      )}

      {/* 1. Identificação e visibilidade */}
      <EditorSection number="01" title="Identificação e visibilidade">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-title`} className="block text-[0.78rem] font-medium text-primary">
              Título do imóvel <span className="text-accent-ink">*</span>
            </label>
            <input
              id={`${id}-title`}
              type="text"
              value={title}
              onChange={(event) => handleTitleChange(event.target.value)}
              placeholder="Ex.: Apartamento de 3 suítes — Zona Sul"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-code`} className="block text-[0.78rem] font-medium text-primary">
              Código de referência
            </label>
            <input
              id={`${id}-code`}
              type="text"
              value={code}
              onChange={(event) => {
                markDirty();
                setCode(event.target.value);
              }}
              placeholder="Ex.: AS-101"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-slug`} className="block text-[0.78rem] font-medium text-primary">
              Identificador do endereço
            </label>
            <input
              id={`${id}-slug`}
              type="text"
              value={slug}
              onChange={(event) => {
                markDirty();
                setSlugTouched(true);
                setSlug(event.target.value);
              }}
              placeholder="apartamento-3-suites-zona-sul"
              className="field field-compact mt-1.5"
            />
            <p className="mt-1 truncate text-[0.72rem] text-text-muted">
              #/imoveis/{slugify(slug || title) || "..."}
            </p>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`${id}-subtitle`}
              className="block text-[0.78rem] font-medium text-primary"
            >
              Subtítulo curto
            </label>
            <input
              id={`${id}-subtitle`}
              type="text"
              value={subtitle}
              onChange={(event) => {
                markDirty();
                setSubtitle(event.target.value);
              }}
              placeholder="Uma frase curta de resumo exibida na ficha"
              className="field field-compact mt-1.5"
            />
          </div>

          <SelectBox
            id={`${id}-status`}
            label="Visibilidade no site"
            value={status}
            onChange={(value) => {
              markDirty();
              setStatus(value as PropertyStatus);
            }}
            options={[
              { value: "publicado", label: "Publicado no catálogo" },
              { value: "rascunho", label: "Rascunho (oculto)" },
            ]}
          />

          <div className="flex flex-wrap items-center gap-5 pt-2 sm:col-span-2 lg:pt-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-primary">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => {
                  markDirty();
                  setFeatured(event.target.checked);
                }}
                className="h-4 w-4 accent-primary"
              />
              Exibir em destaque na inicial
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-primary">
              <input
                type="checkbox"
                checked={isDemo}
                onChange={(event) => {
                  markDirty();
                  setIsDemo(event.target.checked);
                }}
                className="h-4 w-4 accent-primary"
              />
              Marcar como demonstração
            </label>
          </div>
        </div>
      </EditorSection>

      {/* 2. Classificação e informações comerciais */}
      <EditorSection number="02" title="Classificação e dados comerciais">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectBox
            id={`${id}-region`}
            label="Região"
            value={region}
            onChange={(value) => {
              markDirty();
              setRegion(value as PropertyRegion);
            }}
            options={(Object.keys(REGION_LABELS) as PropertyRegion[]).map((key) => ({
              value: key,
              label: REGION_LABELS[key],
            }))}
          />
          <SelectBox
            id={`${id}-type`}
            label="Tipo"
            value={type}
            onChange={(value) => {
              markDirty();
              setType(value as PropertyType);
            }}
            options={(Object.keys(TYPE_LABELS) as PropertyType[]).map((key) => ({
              value: key,
              label: TYPE_LABELS[key],
            }))}
          />
          <SelectBox
            id={`${id}-purpose`}
            label="Finalidade"
            value={purpose}
            onChange={(value) => {
              markDirty();
              setPurpose(value as PropertyPurpose);
            }}
            options={(Object.keys(PURPOSE_LABELS) as PropertyPurpose[]).map((key) => ({
              value: key,
              label: PURPOSE_LABELS[key],
            }))}
          />
          <SelectBox
            id={`${id}-category`}
            label="Categoria"
            value={category}
            onChange={(value) => {
              markDirty();
              setCategory(value as PropertyCategory);
            }}
            options={(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map((key) => ({
              value: key,
              label: CATEGORY_LABELS[key],
            }))}
          />

          <div>
            <label
              htmlFor={`${id}-builder`}
              className="block text-[0.78rem] font-medium text-primary"
            >
              Construtora
            </label>
            <input
              id={`${id}-builder`}
              type="text"
              value={builder}
              onChange={(event) => {
                markDirty();
                setBuilder(event.target.value);
              }}
              placeholder="Ex.: Moura Dubeux"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-stage`} className="block text-[0.78rem] font-medium text-primary">
              Estágio da obra
            </label>
            <input
              id={`${id}-stage`}
              type="text"
              value={stageLabel}
              onChange={(event) => {
                markDirty();
                setStageLabel(event.target.value);
              }}
              placeholder="Ex.: Lançamento, Em obras, Pronto"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label
              htmlFor={`${id}-delivery`}
              className="block text-[0.78rem] font-medium text-primary"
            >
              Previsão de entrega
            </label>
            <input
              id={`${id}-delivery`}
              type="text"
              value={deliveryDate}
              onChange={(event) => {
                markDirty();
                setDeliveryDate(event.target.value);
              }}
              placeholder="Ex.: Dezembro/2027"
              className="field field-compact mt-1.5"
            />
          </div>

          <SelectBox
            id={`${id}-availability`}
            label="Disponibilidade"
            value={availability}
            onChange={(value) => {
              markDirty();
              setAvailability(value as PropertyAvailability | "");
            }}
            options={[
              { value: "", label: "Não informada" },
              ...(Object.keys(AVAILABILITY_LABELS) as PropertyAvailability[]).map((key) => ({
                value: key,
                label: AVAILABILITY_LABELS[key],
              })),
            ]}
          />
        </div>
      </EditorSection>

      {/* 3. Localização e mapa */}
      <EditorSection
        number="03"
        title="Localização e mapa"
        action={
          <button
            type="button"
            onClick={() => applyRegionCoords(region)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-border bg-background px-3 py-1.5 text-[0.76rem] font-medium text-primary hover:border-primary"
          >
            <MapPinIcon className="h-3.5 w-3.5 text-accent-ink" />
            Usar centro da região
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor={`${id}-bairro`}
              className="block text-[0.78rem] font-medium text-primary"
            >
              Bairro ou referência <span className="text-accent-ink">*</span>
            </label>
            <input
              id={`${id}-bairro`}
              type="text"
              value={neighborhoodLabel}
              onChange={(event) => {
                markDirty();
                setNeighborhoodLabel(event.target.value);
              }}
              placeholder="Ex.: Boa Viagem ou faixa de praia"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-city`} className="block text-[0.78rem] font-medium text-primary">
              Cidade / Estado
            </label>
            <input
              id={`${id}-city`}
              type="text"
              value={cityLabel}
              onChange={(event) => {
                markDirty();
                setCityLabel(event.target.value);
              }}
              placeholder="Ex.: Recife/PE ou Ipojuca/PE"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label
              htmlFor={`${id}-address`}
              className="block text-[0.78rem] font-medium text-primary"
            >
              Endereço de exibição
            </label>
            <input
              id={`${id}-address`}
              type="text"
              value={addressLabel}
              onChange={(event) => {
                markDirty();
                setAddressLabel(event.target.value);
              }}
              placeholder="Ex.: Av. de referência ou sob consulta"
              className="field field-compact mt-1.5"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label
              htmlFor={`${id}-mapLabel`}
              className="block text-[0.78rem] font-medium text-primary"
            >
              Legenda do mapa aproximado
            </label>
            <input
              id={`${id}-mapLabel`}
              type="text"
              value={mapLabel}
              onChange={(event) => {
                markDirty();
                setMapLabel(event.target.value);
              }}
              placeholder="Ex.: Região aproximada: Zona Sul do Recife/PE"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-lat`} className="block text-[0.78rem] font-medium text-primary">
              Latitude
            </label>
            <input
              id={`${id}-lat`}
              type="text"
              inputMode="decimal"
              value={mapLat}
              onChange={(event) => {
                markDirty();
                setMapLat(event.target.value);
              }}
              placeholder="-8.1205"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-lng`} className="block text-[0.78rem] font-medium text-primary">
              Longitude
            </label>
            <input
              id={`${id}-lng`}
              type="text"
              inputMode="decimal"
              value={mapLng}
              onChange={(event) => {
                markDirty();
                setMapLng(event.target.value);
              }}
              placeholder="-34.8992"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-zoom`} className="block text-[0.78rem] font-medium text-primary">
              Aproximação do mapa (8 a 18)
            </label>
            <input
              id={`${id}-zoom`}
              type="number"
              min={8}
              max={18}
              value={mapZoom}
              onChange={(event) => {
                markDirty();
                setMapZoom(event.target.value);
              }}
              className="field field-compact mt-1.5"
            />
          </div>
        </div>
      </EditorSection>

      {/* 4. Valor e encargos */}
      <EditorSection number="04" title="Valor e encargos">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectBox
            id={`${id}-priceMode`}
            label="Exibição de valor"
            value={priceMode}
            onChange={(value) => {
              markDirty();
              setPriceMode(value as PriceDisplayMode);
            }}
            options={[
              { value: "ilustrativo", label: "Valor ilustrativo" },
              { value: "consulta", label: "Sob consulta" },
              { value: "confirmado", label: "Valor de referência real" },
            ]}
          />

          <div>
            <label htmlFor={`${id}-price`} className="block text-[0.78rem] font-medium text-primary">
              Valor em reais (somente números)
            </label>
            <input
              id={`${id}-price`}
              type="text"
              inputMode="numeric"
              disabled={priceMode === "consulta"}
              value={priceMode === "consulta" ? "" : priceInput}
              onChange={(event) => {
                markDirty();
                setPriceInput(event.target.value);
              }}
              placeholder={priceMode === "consulta" ? "Sob consulta" : "Ex.: 950000"}
              className="field field-compact mt-1.5 disabled:opacity-55"
            />
          </div>

          <div>
            <label htmlFor={`${id}-condo`} className="block text-[0.78rem] font-medium text-primary">
              Condomínio mensal (R$)
            </label>
            <input
              id={`${id}-condo`}
              type="text"
              inputMode="numeric"
              value={condoFee}
              onChange={(event) => {
                markDirty();
                setCondoFee(event.target.value);
              }}
              placeholder="Opcional · Ex.: 1200"
              className="field field-compact mt-1.5"
            />
          </div>

          <div>
            <label htmlFor={`${id}-iptu`} className="block text-[0.78rem] font-medium text-primary">
              IPTU anual (R$)
            </label>
            <input
              id={`${id}-iptu`}
              type="text"
              inputMode="numeric"
              value={iptuFee}
              onChange={(event) => {
                markDirty();
                setIptuFee(event.target.value);
              }}
              placeholder="Opcional · Ex.: 3800"
              className="field field-compact mt-1.5"
            />
          </div>
        </div>
      </EditorSection>

      {/* 5. Medidas e ficha técnica */}
      <EditorSection number="05" title="Medidas e ficha técnica">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <NumberBox
            id={`${id}-area`}
            label="Área privativa (m²) *"
            value={areaSqm}
            onChange={(value) => {
              markDirty();
              setAreaSqm(value);
            }}
          />
          <NumberBox
            id={`${id}-totalArea`}
            label="Área total (m²)"
            value={totalAreaSqm}
            onChange={(value) => {
              markDirty();
              setTotalAreaSqm(value);
            }}
          />
          <NumberBox
            id={`${id}-bed`}
            label="Quartos"
            value={bedrooms}
            onChange={(value) => {
              markDirty();
              setBedrooms(value);
            }}
          />
          <NumberBox
            id={`${id}-suite`}
            label="Suítes"
            value={suites}
            onChange={(value) => {
              markDirty();
              setSuites(value);
            }}
          />
          <NumberBox
            id={`${id}-bath`}
            label="Banheiros"
            value={bathrooms}
            onChange={(value) => {
              markDirty();
              setBathrooms(value);
            }}
          />
          <NumberBox
            id={`${id}-car`}
            label="Vagas"
            value={parking}
            onChange={(value) => {
              markDirty();
              setParking(value);
            }}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-floor`} className="block text-[0.78rem] font-medium text-primary">
              Andar ou pavimento
            </label>
            <input
              id={`${id}-floor`}
              type="text"
              value={floor}
              onChange={(event) => {
                markDirty();
                setFloor(event.target.value);
              }}
              placeholder="Ex.: 14º andar ou Cobertura"
              className="field field-compact mt-1.5"
            />
          </div>
          <div>
            <label htmlFor={`${id}-sun`} className="block text-[0.78rem] font-medium text-primary">
              Posição solar
            </label>
            <input
              id={`${id}-sun`}
              type="text"
              value={sunPosition}
              onChange={(event) => {
                markDirty();
                setSunPosition(event.target.value);
              }}
              placeholder="Ex.: Nascente, Nascente sul"
              className="field field-compact mt-1.5"
            />
          </div>
        </div>

        <div className="mt-6 rounded-[4px] border border-border bg-background/65 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[0.82rem] font-semibold text-primary">
                Campos extras da ficha técnica
              </p>
              <p className="text-[0.75rem] text-text-muted">
                Adicione informações adicionais como número de torres, elevadores ou unidades por
                andar.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddSpec}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-primary/20 bg-surface px-3.5 py-1.5 text-[0.76rem] font-medium text-primary hover:border-primary"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              Adicionar campo
            </button>
          </div>

          {specs.length > 0 && (
            <div className="mt-3 space-y-2.5">
              {specs.map((spec, index) => (
                <div key={spec.id} className="grid gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(event) => handleUpdateSpec(index, "label", event.target.value)}
                    placeholder="Nome (ex.: Elevadores)"
                    aria-label={`Nome do campo extra ${index + 1}`}
                    className="field field-compact sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(event) => handleUpdateSpec(index, "value", event.target.value)}
                    placeholder="Valor (ex.: 3 sociais e 1 serviço)"
                    aria-label={`Valor do campo extra ${index + 1}`}
                    className="field field-compact sm:col-span-6"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSpec(index)}
                    aria-label={`Remover campo extra ${index + 1}`}
                    className="inline-flex h-[40px] cursor-pointer items-center justify-center rounded-[4px] border border-border bg-surface text-accent-ink hover:border-accent-ink sm:col-span-1"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </EditorSection>

      {/* 6. Textos e diferenciais */}
      <EditorSection number="06" title="Textos, diferenciais e vídeo">
        <div className="grid gap-4">
          <div>
            <label htmlFor={`${id}-short`} className="block text-[0.78rem] font-medium text-primary">
              Resumo para a vitrine
            </label>
            <input
              id={`${id}-short`}
              type="text"
              value={shortDescription}
              onChange={(event) => {
                markDirty();
                setShortDescription(event.target.value);
              }}
              placeholder="Breve descrição exibida na lista de imóveis"
              className="field field-compact mt-1.5"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label
                htmlFor={`${id}-desc`}
                className="block text-[0.78rem] font-medium text-primary"
              >
                Descrição completa (separe parágrafos com linha em branco)
              </label>
              <textarea
                id={`${id}-desc`}
                rows={6}
                value={descriptionText}
                onChange={(event) => {
                  markDirty();
                  setDescriptionText(event.target.value);
                }}
                className="field field-compact mt-1.5 resize-y"
              />
            </div>

            <div>
              <label
                htmlFor={`${id}-newDiff`}
                className="block text-[0.78rem] font-medium text-primary"
              >
                Diferenciais ({differentials.length})
              </label>
              <div className="mt-1.5 flex flex-col gap-2 min-[380px]:flex-row">
                <input
                  id={`${id}-newDiff`}
                  type="text"
                  value={newDiff}
                  onChange={(event) => setNewDiff(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddDifferential();
                    }
                  }}
                  placeholder="Ex.: Varanda ventilada (Enter)"
                  className="field field-compact min-w-0 flex-1"
                />
                <button
                  type="button"
                  onClick={handleAddDifferential}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[4px] bg-primary px-4 text-[0.8125rem] font-semibold text-white hover:bg-primary-hover sm:min-h-[42px]"
                >
                  <PlusIcon className="h-4 w-4" />
                  Incluir
                </button>
              </div>
              {differentials.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {differentials.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-border bg-background px-3 py-1 text-[0.78rem] text-text-primary"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDifferential(index)}
                        aria-label={`Remover diferencial ${item}`}
                        className="cursor-pointer text-text-muted hover:text-accent-ink"
                      >
                        <CloseIcon className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 text-[0.76rem] text-text-muted">
                  Nenhum diferencial adicionado ainda.
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor={`${id}-video`} className="block text-[0.78rem] font-medium text-primary">
              Endereço de vídeo (opcional · YouTube ou Vimeo)
            </label>
            <input
              id={`${id}-video`}
              type="url"
              value={videoUrl}
              onChange={(event) => {
                markDirty();
                setVideoUrl(event.target.value);
              }}
              placeholder="https://www.youtube.com/watch?v=..."
              className="field field-compact mt-1.5"
            />
          </div>
        </div>
      </EditorSection>

      {/* 7. Gestão de fotos */}
      <div ref={mediaSectionRef} id="editor-midia" className="scroll-mt-24">
        <EditorSection
          number="07"
          title={`Fotos do imóvel (${media.length})`}
          description="A primeira imagem aparece como capa. Envie fotos oficiais JPG, PNG ou WebP (até 6 MB) ou escolha da biblioteca ilustrativa. Sem foto enviada, o site exibe o bloco tipográfico vinho e dourado."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowLibrary((open) => !open)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-border bg-background px-3.5 py-2 text-[0.78rem] font-semibold text-primary hover:border-primary"
              >
                <ImageIcon className="h-4 w-4" />
                {showLibrary ? "Fechar biblioteca" : "Biblioteca ilustrativa"}
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-primary px-4 py-2 text-[0.78rem] font-medium text-white hover:bg-primary-hover">
                <UploadIcon className="h-4 w-4" />
                <span>{uploading ? "Preparando..." : "Enviar imagem"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading}
                  onChange={handleFileSelect}
                  className="sr-only"
                />
              </label>
            </div>
          }
        >
          {mediaError && (
            <p
              role="alert"
              className="mb-3 rounded-[4px] border border-accent-ink/60 bg-background px-4 py-2.5 text-[0.82rem] font-medium text-accent-ink"
            >
              {mediaError}
            </p>
          )}

          {showLibrary && (
            <div className="mb-4 grid grid-cols-2 gap-3 rounded-[4px] border border-border bg-background p-4 sm:grid-cols-4 lg:grid-cols-6">
              {STOCK_LIBRARY.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => addFromLibrary(item)}
                  className="group cursor-pointer overflow-hidden rounded-[4px] border border-border bg-surface text-left transition hover:border-primary"
                >
                  <img src={item.src} alt="" className="aspect-[3/2] w-full object-cover" />
                  <p className="truncate px-2 py-1.5 text-[0.7rem] font-medium text-primary">
                    {item.label}
                  </p>
                </button>
              ))}
            </div>
          )}

          {media.length === 0 ? (
            <div className="rounded-[4px] border border-dashed border-border bg-background p-6 text-center text-[0.875rem] text-text-muted">
              Nenhuma foto cadastrada para este imóvel. Enquanto estiver vazio, o site exibirá o
              bloco tipográfico em gradiente vinho e dourado com o nome do empreendimento.
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((item, index) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-[4px] border border-border bg-background/60"
              >
                <div className="relative aspect-[3/2] bg-surface-elevated">
                  <img src={item.src} alt={item.alt} className="h-full w-full object-cover" />
                  {index === 0 && (
                    <span className="absolute top-2.5 left-2.5 rounded-[4px] bg-primary px-2.5 py-1 text-[0.62rem] font-semibold tracking-[0.12em] text-white uppercase">
                      Capa
                    </span>
                  )}
                </div>
                <div className="space-y-2 p-3">
                  <input
                    type="text"
                    value={item.caption ?? ""}
                    onChange={(event) => updateMediaField(index, "caption", event.target.value)}
                    placeholder="Legenda curta"
                    aria-label={`Legenda da foto ${index + 1}`}
                    className="field field-compact text-[0.8rem]"
                  />
                  <input
                    type="text"
                    value={item.alt}
                    onChange={(event) => updateMediaField(index, "alt", event.target.value)}
                    placeholder="Descrição para acessibilidade"
                    aria-label={`Texto alternativo da foto ${index + 1}`}
                    className="field field-compact text-[0.8rem]"
                  />
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveMedia(index, -1)}
                        disabled={index === 0}
                        aria-label="Mover foto para a esquerda"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-primary disabled:opacity-40"
                      >
                        <ChevronLeftIcon className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveMedia(index, 1)}
                        disabled={index === media.length - 1}
                        aria-label="Mover foto para a direita"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-primary disabled:opacity-40"
                      >
                        <ChevronRightIcon className="h-4 w-4" />
                      </button>
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => makeCover(index)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-surface px-2 text-[0.72rem] font-medium text-primary hover:border-primary"
                        >
                          <StarIcon className="h-3.5 w-3.5" />
                          Capa
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMedia(index)}
                      aria-label="Remover foto"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-accent-ink hover:border-accent-ink"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </EditorSection>
      </div>

      {/* 8. Anotação interna */}
      <EditorSection
        number="08"
        title="Anotação interna do corretor"
        description="Este campo aparece apenas aqui no painel e nunca é mostrado aos visitantes do site."
      >
        <label htmlFor={`${id}-notes`} className="sr-only">
          Anotação interna do corretor
        </label>
        <textarea
          id={`${id}-notes`}
          rows={3}
          value={internalNotes}
          onChange={(event) => {
            markDirty();
            setInternalNotes(event.target.value);
          }}
          placeholder="Ex.: Conferir tabela atualizada antes da próxima visita, contato da portaria, observações de negociação..."
          className="field field-compact resize-y"
        />
      </EditorSection>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] w-full cursor-pointer rounded-[4px] border border-border px-5 py-2.5 text-[0.86rem] font-semibold text-primary hover:border-primary sm:w-auto"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="btn-primary w-full sm:w-auto"
        >
          {isNew ? "Criar imóvel" : "Salvar alterações"}
        </button>
      </div>
    </form>
  );
}

function EditorSection({
  number,
  title,
  description,
  action,
  children,
}: {
  number: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="caption-label flex items-center gap-2.5 text-[0.6875rem] text-accent-ink tabular-nums">
            <span aria-hidden="true" className="h-[1.5px] w-6 bg-accent" />
            <span>Etapa {number}</span>
          </p>
          <h3 className="mt-1 font-sans text-[1.125rem] leading-[1.3] font-semibold text-primary">
            {title}
          </h3>
          {description && <p className="mt-1 text-[0.8125rem] text-text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function SelectBox({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.78rem] font-medium text-primary">
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field field-compact appearance-none pr-8"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
      </div>
    </div>
  );
}

function NumberBox({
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
      <label htmlFor={id} className="block text-[0.78rem] font-medium text-primary">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field field-compact mt-1.5"
      />
    </div>
  );
}

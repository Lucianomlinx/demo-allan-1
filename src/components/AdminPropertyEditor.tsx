import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { slugify } from "@/lib/format";
import { compressImageFile, resolveVideoEmbed } from "@/lib/media";
import {
  CATEGORY_LABELS,
  PURPOSE_LABELS,
  REGION_LABELS,
  TYPE_LABELS,
  type PriceDisplayMode,
  type Property,
  type PropertyCategory,
  type PropertyMedia,
  type PropertyPurpose,
  type PropertyRegion,
  type PropertyStatus,
  type PropertyType,
} from "@/types/property";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  StarIcon,
  TrashIcon,
} from "./Icons";

const REGION_COORDS: Record<PropertyRegion, { lat: number; lng: number; zoom: number; label: string }> = {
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
  };
}

type EditorProps = {
  initial: Property;
  isNew: boolean;
  existingSlugs: string[];
  onSave: (property: Property) => void;
  onCancel: () => void;
};

export function AdminPropertyEditor({
  initial,
  isNew,
  existingSlugs,
  onSave,
  onCancel,
}: EditorProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew && Boolean(initial.slug));
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [isDemo, setIsDemo] = useState(initial.isDemo);
  const [status, setStatus] = useState<PropertyStatus>(initial.status);
  const [featured, setFeatured] = useState(initial.featured);
  const [purpose, setPurpose] = useState<PropertyPurpose>(initial.purpose);
  const [type, setType] = useState<PropertyType>(initial.type);
  const [category, setCategory] = useState<PropertyCategory>(initial.category);
  const [region, setRegion] = useState<PropertyRegion>(initial.region);
  const [neighborhoodLabel, setNeighborhoodLabel] = useState(initial.neighborhoodLabel);
  const [addressLabel, setAddressLabel] = useState(initial.addressLabel);
  const [mapLabel, setMapLabel] = useState(initial.map.label);
  const [latitude, setLatitude] = useState(String(initial.map.lat));
  const [longitude, setLongitude] = useState(String(initial.map.lng));
  const [mapZoom, setMapZoom] = useState(String(initial.map.zoom));
  const [stageLabel, setStageLabel] = useState(initial.stageLabel);
  const [priceMode, setPriceMode] = useState<PriceDisplayMode>(initial.priceMode);
  const [priceInput, setPriceInput] = useState(
    initial.referencePrice !== null ? String(initial.referencePrice) : "",
  );
  const [areaSqm, setAreaSqm] = useState(String(initial.areaSqm));
  const [bedrooms, setBedrooms] = useState(String(initial.bedrooms));
  const [suites, setSuites] = useState(String(initial.suites));
  const [bathrooms, setBathrooms] = useState(String(initial.bathrooms));
  const [parking, setParking] = useState(String(initial.parking));
  const [shortDescription, setShortDescription] = useState(initial.shortDescription);
  const [descriptionText, setDescriptionText] = useState(initial.description.join("\n\n"));
  const [differentialsText, setDifferentialsText] = useState(initial.differentials.join("\n"));
  const [videoUrl, setVideoUrl] = useState(initial.videoUrl ?? "");
  const [media, setMedia] = useState<PropertyMedia[]>(initial.media);
  const [uploading, setUploading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  function handleRegionChange(value: PropertyRegion) {
    setRegion(value);
    if (isNew) {
      const coords = REGION_COORDS[value];
      setLatitude(String(coords.lat));
      setLongitude(String(coords.lng));
      setMapZoom(String(coords.zoom));
      setMapLabel(`${coords.label} (endereço ilustrativo)`);
    }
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

  function moveMedia(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= media.length) return;
    setMedia((previous) => {
      const copy = [...previous];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  }

  function makeCover(index: number) {
    if (index === 0) return;
    setMedia((previous) => {
      const copy = [...previous];
      const [chosen] = copy.splice(index, 1);
      copy.unshift(chosen);
      return copy;
    });
  }

  function updateMediaField(index: number, field: "alt" | "caption", value: string) {
    setMedia((previous) =>
      previous.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  function removeMedia(index: number) {
    setMedia((previous) => previous.filter((_, i) => i !== index));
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
      setFormError("Informe uma área em metros quadrados maior que zero.");
      return;
    }

    const coordinates = { lat: Number(latitude), lng: Number(longitude), zoom: Number(mapZoom) };
    if (!Number.isFinite(coordinates.lat) || coordinates.lat < -90 || coordinates.lat > 90 ||
        !Number.isFinite(coordinates.lng) || coordinates.lng < -180 || coordinates.lng > 180 ||
        !Number.isInteger(coordinates.zoom) || coordinates.zoom < 1 || coordinates.zoom > 18) {
      setFormError("Informe latitude, longitude e zoom do mapa válidos.");
      return;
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

    if (videoUrl.trim() && resolveVideoEmbed(videoUrl).kind === "invalid") {
      setFormError("Use um endereço HTTPS válido do YouTube ou Vimeo para o vídeo.");
      return;
    }

    const paragraphs = descriptionText
      .split(/\n{2,}/)
      .map((line) => line.trim())
      .filter(Boolean);

    const diffs = differentialsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    onSave({
      ...initial,
      title: cleanTitle,
      slug: cleanSlug,
      subtitle: subtitle.trim() || "Apresentação do imóvel",
      isDemo,
      status,
      featured,
      purpose,
      type,
      category,
      region,
      neighborhoodLabel: neighborhoodLabel.trim(),
      cityLabel: region === "litoral-sul-pe" ? "Litoral Sul/PE" : "Recife/PE",
      addressLabel: addressLabel.trim() || `${neighborhoodLabel.trim()} · ${REGION_LABELS[region]}`,
      priceMode,
      referencePrice: parsedPrice,
      areaSqm: Math.round(parsedArea),
      bedrooms: Math.max(0, Number(bedrooms) || 0),
      suites: Math.max(0, Number(suites) || 0),
      bathrooms: Math.max(0, Number(bathrooms) || 0),
      parking: Math.max(0, Number(parking) || 0),
      stageLabel: stageLabel.trim() || "Consultar",
      shortDescription:
        shortDescription.trim() || paragraphs[0] || "Detalhes disponíveis no atendimento.",
      description: paragraphs.length > 0 ? paragraphs : ["Detalhes disponíveis no atendimento."],
      differentials: diffs,
      media,
      videoUrl: videoUrl.trim(),
      map: {
        ...coordinates,
        label: mapLabel.trim() || `${REGION_COORDS[region].label}${isDemo ? " (endereço ilustrativo)" : ""}`,
      },
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8 rounded-[1.25rem] border border-line bg-paper p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[0.8rem] font-medium text-muted hover:text-forest"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Voltar para a lista
          </button>
          <h2 className="mt-2 font-display text-[1.9rem] leading-tight text-forest">
            {isNew ? "Cadastrar novo imóvel" : "Editar imóvel"}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full border border-ink/15 px-5 py-2.5 text-[0.84rem] font-medium text-forest hover:border-forest"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-forest px-6 py-2.5 text-[0.84rem] font-medium text-cream hover:bg-forest-deep"
          >
            Salvar alterações
          </button>
        </div>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-xl border border-clay/60 bg-cream px-4 py-3 text-[0.86rem] font-medium text-clay-deep"
        >
          {formError}
        </p>
      )}

      {/* Identificação */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-title`} className="block text-[0.78rem] font-medium text-forest">
            Título do imóvel <span className="text-clay-deep">*</span>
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
          <label htmlFor={`${id}-slug`} className="block text-[0.78rem] font-medium text-forest">
            Identificador do endereço
          </label>
          <input
            id={`${id}-slug`}
            type="text"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
            placeholder="apartamento-3-suites-zona-sul"
            className="field field-compact mt-1.5"
          />
          <p className="mt-1 text-[0.72rem] text-muted">
            Endereço: #/imoveis/{slugify(slug || title) || "..."}
          </p>
        </div>

        <div>
          <label htmlFor={`${id}-subtitle`} className="block text-[0.78rem] font-medium text-forest">
            Subtítulo curto
          </label>
          <input
            id={`${id}-subtitle`}
            type="text"
            value={subtitle}
            onChange={(event) => setSubtitle(event.target.value)}
            placeholder="Uma frase curta de resumo"
            className="field field-compact mt-1.5"
          />
        </div>

        <SelectBox
          id={`${id}-status`}
          label="Visibilidade"
          value={status}
          onChange={(value) => setStatus(value as PropertyStatus)}
          options={[
            { value: "publicado", label: "Publicado no catálogo" },
            { value: "rascunho", label: "Rascunho (oculto)" },
          ]}
        />

        <div className="flex flex-wrap items-center gap-5 pt-5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-forest">
            <input
              type="checkbox"
              checked={featured}
              onChange={(event) => setFeatured(event.target.checked)}
              className="h-4 w-4 accent-forest"
            />
            Exibir em destaque na inicial
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-forest">
            <input
              type="checkbox"
              checked={isDemo}
              onChange={(event) => setIsDemo(event.target.checked)}
              className="h-4 w-4 accent-clay"
            />
            Marcar como demonstração
          </label>
        </div>
      </div>

      {/* Classificação e localização */}
      <div className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
        <SelectBox
          id={`${id}-region`}
          label="Região"
          value={region}
          onChange={(value) => handleRegionChange(value as PropertyRegion)}
          options={(Object.keys(REGION_LABELS) as PropertyRegion[]).map((key) => ({
            value: key,
            label: REGION_LABELS[key],
          }))}
        />
        <SelectBox
          id={`${id}-type`}
          label="Tipo"
          value={type}
          onChange={(value) => setType(value as PropertyType)}
          options={(Object.keys(TYPE_LABELS) as PropertyType[]).map((key) => ({
            value: key,
            label: TYPE_LABELS[key],
          }))}
        />
        <SelectBox
          id={`${id}-purpose`}
          label="Finalidade"
          value={purpose}
          onChange={(value) => setPurpose(value as PropertyPurpose)}
          options={(Object.keys(PURPOSE_LABELS) as PropertyPurpose[]).map((key) => ({
            value: key,
            label: PURPOSE_LABELS[key],
          }))}
        />
        <SelectBox
          id={`${id}-category`}
          label="Categoria"
          value={category}
          onChange={(value) => setCategory(value as PropertyCategory)}
          options={(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map((key) => ({
            value: key,
            label: CATEGORY_LABELS[key],
          }))}
        />

        <div className="sm:col-span-2">
          <label htmlFor={`${id}-bairro`} className="block text-[0.78rem] font-medium text-forest">
            Bairro ou referência de local <span className="text-clay-deep">*</span>
          </label>
          <input
            id={`${id}-bairro`}
            type="text"
            value={neighborhoodLabel}
            onChange={(event) => setNeighborhoodLabel(event.target.value)}
            placeholder="Ex.: Boa Viagem ou faixa de praia"
            className="field field-compact mt-1.5"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${id}-stage`} className="block text-[0.78rem] font-medium text-forest">
            Estágio da obra
          </label>
          <input
            id={`${id}-stage`}
            type="text"
            value={stageLabel}
            onChange={(event) => setStageLabel(event.target.value)}
            placeholder="Ex.: Lançamento, Em obras, Pronto"
            className="field field-compact mt-1.5"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${id}-address`} className="block text-[0.78rem] font-medium text-forest">Endereço ou referência (uso interno)</label>
          <input id={`${id}-address`} type="text" value={addressLabel} onChange={(event) => setAddressLabel(event.target.value)} placeholder="Ex.: referência para visitas" className="field field-compact mt-1.5" />
          <p className="mt-1 text-xs text-muted">Não é mostrado como endereço exato na página pública.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-maplabel`} className="block text-[0.78rem] font-medium text-forest">Descrição da localização aproximada no mapa</label>
          <input id={`${id}-maplabel`} type="text" value={mapLabel} onChange={(event) => setMapLabel(event.target.value)} placeholder="Ex.: Região aproximada: Boa Viagem" className="field field-compact mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <p className="text-[0.78rem] font-medium text-forest">Ponto de referência aproximado</p>
          <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <NumberBox id={`${id}-lat`} label="Latitude" value={latitude} onChange={setLatitude} step="any" />
            <NumberBox id={`${id}-lng`} label="Longitude" value={longitude} onChange={setLongitude} step="any" />
            <NumberBox id={`${id}-zoom`} label="Zoom" value={mapZoom} onChange={setMapZoom} step="1" />
          </div>
          <p className="mt-1 text-xs text-muted">Use somente a região geral, não o endereço exato de clientes.</p>
        </div>
      </div>

      {/* Valor e medidas */}
      <div className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-7">
        <div className="lg:col-span-2">
          <SelectBox
            id={`${id}-priceMode`}
            label="Exibição de valor"
            value={priceMode}
            onChange={(value) => setPriceMode(value as PriceDisplayMode)}
            options={[
              { value: "ilustrativo", label: "Valor ilustrativo" },
              { value: "consulta", label: "Sob consulta" },
              { value: "confirmado", label: "Valor de referência real" },
            ]}
          />
        </div>

        <div className="lg:col-span-2">
          <label htmlFor={`${id}-price`} className="block text-[0.78rem] font-medium text-forest">
            Valor em reais (somente números)
          </label>
          <input
            id={`${id}-price`}
            type="text"
            inputMode="numeric"
            disabled={priceMode === "consulta"}
            value={priceMode === "consulta" ? "" : priceInput}
            onChange={(event) => setPriceInput(event.target.value)}
            placeholder={priceMode === "consulta" ? "Sob consulta" : "Ex.: 950000"}
            className="field field-compact mt-1.5 disabled:opacity-55"
          />
        </div>

        <NumberBox id={`${id}-area`} label="Área (m²)" value={areaSqm} onChange={setAreaSqm} />
        <NumberBox id={`${id}-bed`} label="Quartos" value={bedrooms} onChange={setBedrooms} />
        <NumberBox id={`${id}-suite`} label="Suítes" value={suites} onChange={setSuites} />
        <NumberBox id={`${id}-bath`} label="Banheiros" value={bathrooms} onChange={setBathrooms} />
        <NumberBox id={`${id}-car`} label="Vagas" value={parking} onChange={setParking} />
      </div>

      {/* Textos e vídeo */}
      <div className="grid gap-4 border-t border-line pt-6">
        <div>
          <label htmlFor={`${id}-short`} className="block text-[0.78rem] font-medium text-forest">
            Resumo para a vitrine
          </label>
          <input
            id={`${id}-short`}
            type="text"
            value={shortDescription}
            onChange={(event) => setShortDescription(event.target.value)}
            placeholder="Breve descrição exibida na lista de imóveis"
            className="field field-compact mt-1.5"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor={`${id}-desc`} className="block text-[0.78rem] font-medium text-forest">
              Descrição completa (separe parágrafos com linha em branco)
            </label>
            <textarea
              id={`${id}-desc`}
              rows={5}
              value={descriptionText}
              onChange={(event) => setDescriptionText(event.target.value)}
              className="field field-compact mt-1.5 resize-y"
            />
          </div>
          <div>
            <label htmlFor={`${id}-diffs`} className="block text-[0.78rem] font-medium text-forest">
              Diferenciais (um item por linha)
            </label>
            <textarea
              id={`${id}-diffs`}
              rows={5}
              value={differentialsText}
              onChange={(event) => setDifferentialsText(event.target.value)}
              placeholder={"Varanda ventilada\nPiscina na cobertura\nPortaria 24 horas"}
              className="field field-compact mt-1.5 resize-y"
            />
          </div>
        </div>

        <div>
          <label htmlFor={`${id}-video`} className="block text-[0.78rem] font-medium text-forest">
            Endereço de vídeo (opcional · YouTube ou Vimeo)
          </label>
          <input
            id={`${id}-video`}
            type="url"
            value={videoUrl}
            onChange={(event) => setVideoUrl(event.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="field field-compact mt-1.5"
          />
        </div>
      </div>

      {/* Gestão de mídia */}
      <div className="border-t border-line pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-[1.5rem] leading-tight text-forest">
              Fotos do imóvel ({media.length})
            </h3>
            <p className="mt-1 text-[0.8rem] text-muted">
              A primeira imagem aparece como capa. As fichas demonstrativas usam fotos ilustrativas;
              para um anúncio real, envie apenas imagens autorizadas (JPG, PNG ou WebP, até 6 MB).
              Sem foto, será exibido um fundo tipográfico.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[0.8rem] font-medium text-cream hover:bg-forest-deep">
              <span>{uploading ? "Preparando..." : "Enviar imagem do aparelho"}</span>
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
        </div>

        {mediaError && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-clay/60 bg-cream px-4 py-2.5 text-[0.82rem] font-medium text-clay-deep"
          >
            {mediaError}
          </p>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((item, index) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-line bg-cream/60"
            >
              <div className="relative aspect-[3/2] bg-sand">
                <img src={item.src} alt={item.alt} className="h-full w-full object-cover" />
                {index === 0 && (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-forest px-2.5 py-1 text-[0.62rem] font-semibold tracking-[0.12em] text-cream uppercase">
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
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper text-forest disabled:opacity-40"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMedia(index, 1)}
                      disabled={index === media.length - 1}
                      aria-label="Mover foto para a direita"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper text-forest disabled:opacity-40"
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </button>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => makeCover(index)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-line bg-paper px-2 text-[0.72rem] font-medium text-forest hover:border-forest"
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
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper text-clay-deep hover:border-clay"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-full border border-ink/15 px-5 py-2.5 text-[0.86rem] font-medium text-forest hover:border-forest"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="cursor-pointer rounded-full bg-forest px-6 py-2.5 text-[0.86rem] font-medium text-cream hover:bg-forest-deep"
        >
          {isNew ? "Criar imóvel" : "Salvar alterações"}
        </button>
      </div>
    </form>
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
      <label htmlFor={id} className="block text-[0.78rem] font-medium text-forest">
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
        <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

function NumberBox({
  id,
  label,
  value,
  onChange,
  step = "1",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  step?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.78rem] font-medium text-forest">
        {label}
      </label>
      <input
        id={id}
        type="number"
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field field-compact mt-1.5"
      />
    </div>
  );
}

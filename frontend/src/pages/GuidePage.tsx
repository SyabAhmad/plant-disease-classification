import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, BookOpen, ChevronRight, Leaf, Search, ShieldCheck, Sprout, Sun } from "lucide-react";
import type { Disease } from "../types/api";

const diseases: Disease[] = [
  { id: 1, label: "Tomato___Early_blight", crop: "Tomato", name: "Early blight", causeType: "fungal", symptoms: "Brown concentric rings often appear on older leaves, sometimes surrounded by yellowing. Spots can expand in warm, humid conditions.", treatment: "Remove affected lower leaves and dispose of them away from the garden. Improve airflow and avoid wetting foliage. Follow local guidance before using any fungicide.", prevention: "Rotate crops, space plants for airflow, water at soil level and clear plant debris at the end of the season.", severity: "moderate" },
  { id: 2, label: "Potato___Late_blight", crop: "Potato", name: "Late blight", causeType: "fungal", symptoms: "Dark, water-soaked patches can spread quickly across leaves and stems. Pale growth may appear on leaf undersides in humid weather.", treatment: "Remove and safely dispose of affected material. Avoid handling wet plants and seek local extension advice quickly if symptoms spread.", prevention: "Use healthy seed stock, keep foliage dry, rotate crops and remove volunteer potatoes.", severity: "high" },
  { id: 3, label: "Tomato___Septoria_leaf_spot", crop: "Tomato", name: "Septoria leaf spot", causeType: "fungal", symptoms: "Small circular spots with pale centers and dark edges usually begin on lower leaves and may have tiny dark specks.", treatment: "Prune affected leaves when dry, sanitize tools and avoid overhead irrigation. Monitor new growth for spread.", prevention: "Mulch to reduce soil splash, rotate away from nightshades and provide generous spacing.", severity: "moderate" },
  { id: 4, label: "Pepper___bacterial_spot", crop: "Pepper", name: "Bacterial leaf spot", causeType: "bacterial", symptoms: "Small dark lesions may have yellow halos and can appear on leaves and fruit, especially after warm, wet weather.", treatment: "Remove badly affected plants if disease is spreading. Avoid working among wet plants and check regional recommendations.", prevention: "Choose clean seed, rotate crops and water at the base to limit leaf wetness.", severity: "high" },
  { id: 5, label: "Tomato___healthy", crop: "Tomato", name: "Healthy leaf habits", causeType: "healthy", symptoms: "Even color, firm growth and no expanding spots are encouraging signs. Keep checking new leaves over time.", treatment: "Maintain consistent watering and avoid sudden changes in light or temperature.", prevention: "Inspect leaves regularly, keep tools clean and give plants room to grow.", severity: "low" },
];

export const GuidePage = () => {
  const { diseaseId } = useParams();
  const [query, setQuery] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("All plants");
  const [cause, setCause] = useState("Any cause");
  const disease = diseases.find((item) => item.id === Number(diseaseId));
  const crops = [...new Set(diseases.map((item) => item.crop))];
  const filtered = useMemo(
    () => diseases.filter((item) => {
      const matchesQuery = `${item.name} ${item.crop} ${item.symptoms}`.toLowerCase().includes(query.toLowerCase());
      const matchesCrop = selectedCrop === "All plants" || item.crop === selectedCrop;
      const matchesCause = cause === "Any cause" || item.causeType === cause;
      return matchesQuery && matchesCrop && matchesCause;
    }),
    [query, selectedCrop, cause],
  );

  if (diseaseId) {
    return (
      <section className="h-full overflow-y-auto bg-background px-5 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <Link to="/guide" className="mb-7 inline-flex items-center gap-2 text-xs font-bold text-ink-muted transition hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Back to plant library
          </Link>
          {disease ? <DiseaseDetail disease={disease} /> : <div className="surface-card p-10 text-center">
            <p className="font-semibold">We couldn’t find that guide entry.</p>
            <Link to="/guide" className="mt-3 inline-block text-sm font-bold text-primary">Browse the library</Link>
          </div>}
        </div>
      </section>
    );
  }

  return (
    <section className="h-full overflow-y-auto bg-background px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="eyebrow">A FIELD GUIDE FOR GROWERS</p>
            <h2 className="page-heading mt-2">Know what to look for.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">Explore common plant concerns, understand the signs, and find calm, practical next steps.</p>
          </div>
          <span className="hidden h-24 w-24 place-items-center rounded-[28px] bg-primary/10 text-primary lg:grid"><BookOpen className="h-10 w-10" strokeWidth={1.5} /></span>
        </header>

        <div className="mb-6 surface-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
          <label className="relative min-w-0 flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} className="field-control h-11 border-transparent bg-background pl-10" placeholder="Search a plant, disease or symptom…" aria-label="Search plant guide" />
          </label>
          <div className="flex gap-2 overflow-x-auto px-1 pb-1 sm:pb-0">
            {["All plants", ...crops].map((crop) => (
              <button key={crop} type="button" onClick={() => setSelectedCrop(crop)} className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold transition ${selectedCrop === crop ? "bg-primary text-white" : "bg-surface-muted text-ink-muted hover:text-primary"}`}>
                {crop}
              </button>
            ))}
          </div>
          <select value={cause} onChange={(event) => setCause(event.target.value)} className="field-control h-10 w-full sm:w-40" aria-label="Filter by cause">
            <option>Any cause</option>
            <option value="fungal">Fungal</option>
            <option value="bacterial">Bacterial</option>
            <option value="viral">Viral</option>
            <option value="healthy">Plant care</option>
          </select>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-semibold text-ink-muted">{filtered.length} guide entries</p>
          <p className="text-[10px] text-ink-muted">Educational information · not a definitive diagnosis</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item, index) => <DiseaseCard key={item.id} disease={item} index={index} />)}
        </div>
        {filtered.length === 0 && <div className="surface-card p-12 text-center">
          <p className="font-bold">No guides match that search.</p>
          <button type="button" onClick={() => { setQuery(""); setSelectedCrop("All plants"); setCause("Any cause"); }} className="mt-2 text-xs font-bold text-primary">Clear search</button>
        </div>}
      </div>
    </section>
  );
};

const DiseaseCard = ({ disease, index }: { disease: Disease; index: number }) => (
  <Link to={`/guide/${disease.id}`} className="group surface-card overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(27,54,38,0.10)]">
    <div className={`relative flex h-36 items-end overflow-hidden p-5 ${index % 3 === 0 ? "bg-gradient-to-br from-[#e7efdf] to-[#f6f7ee]" : index % 3 === 1 ? "bg-gradient-to-br from-[#e7eee9] to-[#f4f6f1]" : "bg-gradient-to-br from-[#eeeade] to-[#f8f6ef]"}`}>
      <div className="absolute -right-4 -top-8 h-40 w-40 rounded-full border border-primary/10" />
      <div className="absolute right-8 top-5 grid h-20 w-20 rotate-12 place-items-center rounded-[28px] bg-white/70 text-primary shadow-sm transition group-hover:rotate-0"><Leaf className="h-9 w-9" strokeWidth={1.4} /></div>
      <span className="relative rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink-muted">{disease.crop}</span>
    </div>
    <div className="p-5">
      <div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">{disease.causeType === "healthy" ? "Plant care" : `${disease.causeType} concern`}</span><span className={`h-2 w-2 rounded-full ${disease.severity === "high" ? "bg-danger" : disease.severity === "moderate" ? "bg-warning" : "bg-success"}`} title={`${disease.severity} severity`} /></div>
      <h3 className="text-lg font-bold tracking-tight group-hover:text-primary">{disease.name}</h3>
      <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-muted">{disease.symptoms}</p>
      <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-primary">Read the guide <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
    </div>
  </Link>
);

const DiseaseDetail = ({ disease }: { disease: Disease }) => (
  <>
    <div className="surface-card leaf-glow overflow-hidden"><div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end"><div><span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary"><Leaf className="h-3.5 w-3.5" /> {disease.crop} · {disease.causeType}</span><h2 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{disease.name}</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-ink-muted">{disease.symptoms}</p></div><Link to="/chat" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white transition hover:bg-primary-hover"><Leaf className="h-4 w-4" /> Ask about your plant <ArrowUpRight className="h-3.5 w-3.5" /></Link></div></div>
    <div className="mt-5 grid gap-4 md:grid-cols-2"><DetailCard icon={<Sprout className="h-4 w-4" />} title="What to do" body={disease.treatment} /><DetailCard icon={<ShieldCheck className="h-4 w-4" />} title="Prevention" body={disease.prevention} /><DetailCard icon={<Search className="h-4 w-4" />} title="What to look for" body={disease.symptoms} /><DetailCard icon={<Sun className="h-4 w-4" />} title="A note on diagnosis" body="Several plant issues can look alike. Consider growing conditions, check more than one leaf, and consult a local expert if symptoms worsen." /></div>
  </>
);

const DetailCard = ({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) => <article className="surface-card p-5 sm:p-6"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">{icon}</span><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-6 text-ink-muted">{body}</p></article>;

export default GuidePage;

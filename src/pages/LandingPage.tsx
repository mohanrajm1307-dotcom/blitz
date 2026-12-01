import {
  ArrowRight,
  Bot,
  Camera,
  FileSpreadsheet,
  Globe,
  Layers,
  Play,
  Route,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import {HERO_SATELLITE_IMAGE, SAMPLE_MEDIA_PRESETS} from '../data/demoScenario';
import {useDisastra} from '../context/DisastraContext';

export function LandingPage() {
  const {setActivePage, loadSampleDisasterScenario} = useDisastra();

  const floodPreview = SAMPLE_MEDIA_PRESETS[0];

  return (
    <div className="min-h-screen bg-[#071426] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#071426]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            DISASTRA AI
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
            aria-label="Primary navigation"
          >
            <a
              href="#capabilities"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Agent Workflow
            </a>
            <a
              href="#scenario"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Demo Scenario
            </a>
            <a
              href="#modules"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Platform
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className="px-4 py-2 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#20D9E8] mb-3">
              Detect. Analyse. Prioritise. Respond.
            </p>
            <h1 className="font-display font-bold text-white tracking-tight leading-[1.08] text-[clamp(2.25rem,4vw,3.75rem)] max-w-2xl [text-wrap:balance]">
              AI-Powered Disaster Intelligence.
            </h1>
            <p className="mt-5 text-base lg:text-lg text-slate-300 leading-relaxed max-w-xl">
              DISASTRA AI equips emergency operations teams to interpret satellite
              and drone imagery, estimate structural damage, coordinate five
              specialised AI agents, and dispatch rescue units over accessible routes.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                className="px-5 py-3 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Launch Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#capabilities"
                className="px-5 py-3 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/15 text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Explore Features
              </a>
              <button
                type="button"
                onClick={() => loadSampleDisasterScenario('agents')}
                className="px-4 py-3 rounded-lg text-[#20D9E8] hover:bg-[#20D9E8]/10 text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Load Sample Disaster Scenario</span>
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="font-mono text-2xl font-bold text-white tabular-nums">
                  5
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Chained AI Agents
                </div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-[#20D9E8] tabular-nums">
                  6
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Simulated Sectors
                </div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-white tabular-nums">
                  CSV / GIS
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  GeoJSON Export Ready
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[320px] lg:h-full rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-br from-[#10243D] to-[#071426]">
              <img
                src={HERO_SATELLITE_IMAGE}
                alt="High-altitude satellite observation of coastal urban flooding at twilight"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-[#071426]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#20D9E8]">
                    Earth Observation & Aerial Telemetry
                  </div>
                  <div className="text-base font-display font-semibold text-white mt-0.5">
                    Coastal River Delta Flood Response Scenario
                  </div>
                </div>
                <div className="text-xs font-mono text-slate-300 tabular-nums">
                  Simulated Demo · 13.0827° N, 80.2707° E
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="capabilities" className="py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#20D9E8]">
              Operational Capabilities
            </p>
            <h2 className="font-display font-bold text-3xl text-white mt-2 [text-wrap:balance]">
              Built for rapid assessment from raw imagery to field dispatch
            </h2>
          </div>

          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <button
              type="button"
              onClick={() => setActivePage('analysis')}
              className="md:col-span-2 text-left rounded-2xl bg-[#10243D] border border-white/10 hover:border-[#2585FF]/50 p-7 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-4">
                <Camera className="w-6 h-6 text-[#20D9E8]" aria-hidden="true" />
                <span className="text-xs text-slate-400">
                  Satellite · Drone Photo · Drone Video
                </span>
              </div>
              <h3 className="font-display font-semibold text-xl text-white mt-4">
                01. Multi-Modal Aerial Detection & Bounding Boxes
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed max-w-2xl">
                Upload satellite orthomosaics or drone video feeds to isolate
                stranded people, vehicles, buildings, road corridors, and
                flood-affected zones with confidence scores and geo-coordinates.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('damage')}
              className="text-left rounded-2xl bg-[#10243D] border border-white/10 hover:border-[#2585FF]/50 p-7 transition-colors cursor-pointer"
            >
              <ShieldAlert className="w-6 h-6 text-orange-400" aria-hidden="true" />
              <h3 className="font-display font-semibold text-xl text-white mt-4">
                02. Structural & Flood Damage Grading
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Classifies buildings from intact to destroyed alongside road
                obstruction rates and floodwater depth estimates across every sector.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('map')}
              className="text-left rounded-2xl bg-[#10243D] border border-white/10 hover:border-[#2585FF]/50 p-7 transition-colors cursor-pointer"
            >
              <Globe className="w-6 h-6 text-[#2585FF]" aria-hidden="true" />
              <h3 className="font-display font-semibold text-xl text-white mt-4">
                03. Interactive GIS Command Map
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Toggle hospitals, emergency shelters, rescue bases, road
                accessibility layers, and severity-coded disaster markers on Leaflet.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('resources')}
              className="text-left rounded-2xl bg-[#10243D] border border-white/10 hover:border-[#2585FF]/50 p-7 transition-colors cursor-pointer"
            >
              <Truck className="w-6 h-6 text-emerald-400" aria-hidden="true" />
              <h3 className="font-display font-semibold text-xl text-white mt-4">
                04. Resource Allocation & Route Bypass
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Dispatch swift-water boats, ambulances, and supplies to priority
                zones while routing around flooded or fractured roads.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('reports')}
              className="text-left rounded-2xl bg-[#10243D] border border-white/10 hover:border-[#2585FF]/50 p-7 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-6 h-6 text-[#20D9E8]" aria-hidden="true" />
              <h3 className="font-display font-semibold text-xl text-white mt-4">
                05. Automated SITREP, CSV & GeoJSON
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Compile live assessment records, agent rationale, and resource logs
                into downloadable CSV tables and RFC 7946 GeoJSON files.
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* 5-Agent Workflow Section */}
      <section id="workflow" className="py-16 lg:py-20 border-b border-white/10 bg-[#0A1A30]/50">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#20D9E8]">
                Agentic AI Architecture
              </p>
              <h2 className="font-display font-bold text-3xl text-white mt-2 [text-wrap:balance]">
                Five specialised agents passing structured intelligence end to end
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('agents')}
              className="px-4 py-2.5 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/15 text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-[#20D9E8]" aria-hidden="true" />
              <span>Open Agentic Control Centre</span>
            </button>
          </div>

          <div className="mt-10 grid md:grid-cols-5 gap-4">
            {[
              {
                step: '01',
                title: 'Image Interpretation',
                desc: 'Detects people, vehicles, buildings, roads, and flood boundaries.',
                handoff: 'Passes bounding coordinates & counts',
              },
              {
                step: '02',
                title: 'Damage Assessment',
                desc: 'Estimates structural collapse, flood depth, and road impairment.',
                handoff: 'Passes severity & damaged polygons',
              },
              {
                step: '03',
                title: 'Spatial Reasoning',
                desc: 'Maps nearby open hospitals, shelters, and blocked road links.',
                handoff: 'Passes facility & route constraints',
              },
              {
                step: '04',
                title: 'Prioritisation',
                desc: 'Scores life-safety urgency across affected sectors.',
                handoff: 'Passes ranked intervention queue',
              },
              {
                step: '05',
                title: 'Response Planning',
                desc: 'Recommends rescue teams, watercraft, ambulances, and supply drops.',
                handoff: 'Outputs explainable dispatch orders',
              },
            ].map((agent) => (
              <div
                key={agent.step}
                className="rounded-xl bg-[#10243D] border border-white/10 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono text-xs font-semibold text-[#20D9E8]">
                    Agent {agent.step}
                  </div>
                  <h3 className="font-display font-semibold text-base text-white mt-2">
                    {agent.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    {agent.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-slate-400">
                  {agent.handoff}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Scenario Callout */}
      <section id="scenario" className="py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-white/15 bg-[#10243D]">
            <img
              src={floodPreview.imageUrl}
              alt="Sample aerial drone image of urban flooding with stranded rooftop residents and emergency rescue van"
              referrerPolicy="no-referrer"
              className="w-full aspect-video object-cover"
            />
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-amber-300">
              Interactive Hackathon Demonstration (Simulated)
            </p>
            <h2 className="font-display font-bold text-3xl text-white mt-2 [text-wrap:balance]">
              Experience the full Urban Flood Delta scenario in one click
            </h2>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              Load our pre-calibrated urban flood reconnaissance dataset to inspect
              rooftop civilian detections, execute all five AI agents live, route
              around submerged causeways, and export GeoJSON reports.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => loadSampleDisasterScenario('dashboard')}
                className="px-5 py-3 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Load Sample Disaster Scenario</span>
              </button>
              <button
                type="button"
                onClick={() => loadSampleDisasterScenario('analysis')}
                className="px-4 py-3 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/15 text-slate-100 text-sm font-semibold transition-colors cursor-pointer"
              >
                Inspect Aerial Detections
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Directory */}
      <section id="modules" className="py-14 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h3 className="font-display font-semibold text-xl text-white">
              Jump directly to any operations module
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Shared central state keeps detections, GIS markers, resources, and exports synchronized.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {[
              {id: 'dashboard' as const, label: 'Dashboard', icon: Layers},
              {id: 'analysis' as const, label: 'Media Analysis', icon: Camera},
              {id: 'map' as const, label: 'GIS Map', icon: Globe},
              {id: 'agents' as const, label: 'AI Agents', icon: Bot},
              {id: 'routes' as const, label: 'Route Planner', icon: Route},
              {id: 'reports' as const, label: 'Reports & Export', icon: FileSpreadsheet},
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActivePage(m.id)}
                  className="px-3.5 py-2 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#20D9E8]" aria-hidden="true" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Professional Footer */}
      <footer className="py-8 px-6 lg:px-10 max-w-[1440px] w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="font-display font-semibold text-white">DISASTRA AI</span>
          <span aria-hidden="true">·</span>
          <span>Agentic AI Disaster Assessment & Emergency Response Platform</span>
        </div>
        <div>
          Demo datasets & simulated AI outputs clearly labelled · FastAPI & Vision API ready
        </div>
      </footer>
    </div>
  );
}

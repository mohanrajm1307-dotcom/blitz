import {
  AlertTriangle,
  ArrowDown,
  Bot,
  CheckCircle2,
  Clock,
  Loader2,
  Play,
  Truck,
} from 'lucide-react';
import {useDisastra} from '../context/DisastraContext';
import {AgentStatus} from '../types/disaster';

function AgentStatusBadge({status}: {status: AgentStatus}) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  if (status === 'Processing') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#20D9E8] whitespace-nowrap">
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        <span>Processing</span>
      </span>
    );
  }
  if (status === 'Needs attention') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Needs attention</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Waiting</span>
    </span>
  );
}

export function AgentControlPage() {
  const {
    agents,
    isRunningAgents,
    executeAllAgents,
    simulateAttentionFlag,
    setSimulateAttentionFlag,
    applyAgentRecommendations,
    setActivePage,
  } = useDisastra();

  const allCompleted = agents.every(
    (a) => a.status === 'Completed' || a.status === 'Needs attention'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Multi-Agent Orchestration · Simulated Demo Workflow
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            Agentic AI Control Centre
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Five specialised AI agents execute sequentially so each agent&apos;s
            structured output becomes the direct input to the next stage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 bg-[#10243D] border border-white/10 px-3 py-2 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={simulateAttentionFlag}
              onChange={(e) => setSimulateAttentionFlag(e.target.checked)}
              className="accent-orange-500 w-3.5 h-3.5"
            />
            <span>Simulate Road Blockage Exception</span>
          </label>

          <button
            type="button"
            onClick={() => executeAllAgents()}
            disabled={isRunningAgents}
            className="px-5 py-2.5 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            {isRunningAgents ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Executing Agents...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Execute All Agents</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Horizontal Visual Pipeline Summary Strip */}
      <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
        <div className="text-xs font-semibold text-slate-300 mb-4">
          Live Execution Pipeline Status
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className={`rounded-lg p-3.5 border transition-colors ${
                agent.status === 'Processing'
                  ? 'bg-[#2585FF]/15 border-[#20D9E8]'
                  : agent.status === 'Needs attention'
                    ? 'bg-orange-500/10 border-orange-500/40'
                    : agent.status === 'Completed'
                      ? 'bg-[#071426] border-emerald-500/35'
                      : 'bg-[#071426] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#20D9E8] font-semibold">
                  Agent 0{agent.order}
                </span>
                <AgentStatusBadge status={agent.status} />
              </div>
              <div className="text-xs font-semibold text-white mt-2">
                {agent.name}
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
                {agent.status === 'Waiting'
                  ? 'Queued'
                  : `${agent.executionMs} ms · ${(agent.confidence * 100).toFixed(0)}% conf`}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Chained Agent Cards */}
      <div className="space-y-4">
        {agents.map((agent, index) => (
          <div key={agent.id}>
            <div
              className={`rounded-xl bg-[#10243D] border p-5 transition-colors ${
                agent.status === 'Processing'
                  ? 'border-[#20D9E8]'
                  : agent.status === 'Needs attention'
                    ? 'border-orange-500/50'
                    : 'border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#071426] border border-white/10 flex items-center justify-center text-[#20D9E8] font-mono text-sm font-bold shrink-0">
                    0{agent.order}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="font-display font-bold text-lg text-white">
                        {agent.name}
                      </h2>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">{agent.role}</p>
                  </div>
                </div>
                <AgentStatusBadge status={agent.status} />
              </div>

              <div className="grid lg:grid-cols-12 gap-5 mt-4">
                {/* Input & Reasoning */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="p-3.5 rounded-lg bg-[#071426] border border-white/10">
                    <div className="text-[11px] font-semibold text-[#20D9E8]">
                      Input Received {index > 0 ? `(From Agent 0${index})` : '(Media Feed)'}
                    </div>
                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                      {agent.inputSummary}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#071426] border border-white/10">
                    <div className="text-[11px] font-semibold text-slate-300">
                      Explainable Reasoning
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {agent.explainabilityNote}
                    </p>
                  </div>
                </div>

                {/* Output Payload */}
                <div className="lg:col-span-7 p-4 rounded-lg bg-[#071426] border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-semibold text-emerald-400">
                        Structured Output{' '}
                        {index < agents.length - 1
                          ? `(Passed to Agent 0${index + 2})`
                          : '(Final Response Plan)'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        Simulated Agent Output
                      </span>
                    </div>
                    <p className="text-sm font-medium text-white mb-3">
                      {agent.status === 'Waiting'
                        ? 'Awaiting upstream execution...'
                        : agent.outputSummary}
                    </p>

                    {agent.status !== 'Waiting' && (
                      <div className="grid sm:grid-cols-2 gap-2.5 pt-3 border-t border-white/10">
                        {Object.entries(agent.structuredOutput).map(([k, v]) => (
                          <div key={k} className="text-xs">
                            <span className="text-slate-400 block">{k}</span>
                            <span className="text-slate-100 font-mono text-[11px] mt-0.5 block">
                              {Array.isArray(v) ? v.join(' · ') : String(v)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {agent.id === 'agent-5' && allCompleted && (
                    <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-300">
                        Ready to commit recommended units to live dispatch queue.
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => applyAgentRecommendations()}
                          className="px-3.5 py-2 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Apply Dispatches</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivePage('resources')}
                          className="px-3.5 py-2 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/15 text-xs font-semibold text-[#20D9E8] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Open Resource Manager</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {index < agents.length - 1 && (
              <div className="flex justify-center py-1.5">
                <ArrowDown
                  className="w-4 h-4 text-[#20D9E8]/70"
                  aria-hidden="true"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

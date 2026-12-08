import { useState } from 'react';
import type { CurriculumUnit } from './contract';

export function CurriculumVisual({ visual }: { visual: CurriculumUnit['visual'] }) {
  const [step, setStep] = useState(0);
  const current = visual.steps[step];
  return <section className="curriculum-visual">
    <h4>{visual.title}</h4>
    <div className="curriculum-timeline" aria-label="Etapas" role="group">
      {visual.steps.map((item, index) => <button type="button" key={index} aria-current={step === index ? 'step' : undefined}
        onClick={() => setStep(index)}>{item.label}</button>)}
    </div>
    <p aria-live="polite">{current.detail}</p>
  </section>;
}

export function FunctionGraph({ graph }: { graph: NonNullable<CurriculumUnit['graph']> }) {
  const [x, setX] = useState(0);
  const maxX = graph.values.length - 1;
  const minY = Math.min(0, ...graph.values);
  const maxY = Math.max(minY + 1, 0, ...graph.values);
  const y = graph.values[x];
  const valueFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const plotX = (value: number) => 29 + value * 264 / maxX;
  const plotY = (value: number) => 141 - (value - minY) * 122 / (maxY - minY);
  return <figure className="curriculum-visual curriculum-graph">
    <figcaption>{graph.title}</figcaption>
    <svg viewBox="0 0 320 174" role="img" aria-label={`Gráfico discreto. ${graph.xLabel}: ${x}. ${graph.yLabel}: ${valueFormat.format(y)}.`}>
      <path d={`M23 ${plotY(0)} H301 M29 15 V147`} fill="none" stroke="currentColor" opacity=".6" />
      <text x="27" y="163" fill="currentColor">0</text>
      <text x="281" y="163" fill="currentColor">{maxX}</text>
      <line x1={plotX(x)} x2={plotX(x)} y1={plotY(0)} y2={plotY(y)} stroke="currentColor" strokeDasharray="3 3" />
      {graph.values.map((output, input) => <circle key={input} cx={plotX(input)} cy={plotY(output)}
        r={x === input ? 5 : 1.7} fill="currentColor" />)}
    </svg>
    <label>{graph.xLabel}
      <input type="range" min="0" max={maxX} value={x} onChange={event => setX(event.currentTarget.valueAsNumber)} />
    </label>
    <output>{graph.xLabel}: {x} · {graph.yLabel}: {valueFormat.format(y)}</output>
  </figure>;
}

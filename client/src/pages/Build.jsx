import { useId } from 'react';
import { useEnquiry } from '../context/EnquiryContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { Seo, useSiteUrl } from '../components/ui/Seo.jsx';
import { SofaStage } from '../three/SofaStage.jsx';
import { SwatchRow } from '../components/ui/Swatch.jsx';
import { EnquiryForm } from '../components/enquiry/EnquiryForm.jsx';
import { useConfigurator } from '../components/configurator/useConfigurator.js';
import { EstimateLine, OptionButton, SeatButton } from '../components/configurator/Parts.jsx';
import { ARM_LABELS, ARMS, LEG_LABELS, LEGS, MATERIAL_LABELS, SHAPE_LABELS, SHAPES } from '../three/config.js';
import { breadcrumbJsonLd } from '../lib/jsonld.js';

function Step({ n, title, children, id }) {
  return (
    <fieldset className="border-0 p-0">
      <legend id={id} className="mb-4 flex items-center gap-3">
        <span className="display grid h-10 w-10 place-items-center rounded-full bg-navy text-lg text-butter" aria-hidden="true">
          {n}
        </span>
        <span className="display-sm text-2xl sm:text-3xl">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export default function Build() {
  const cfg = useConfigurator({ syncUrl: true, preferFabric: 'Butter velvet' });
  const { openEnquiry } = useEnquiry();
  const s = useSettings();
  const site = useSiteUrl();
  const uid = useId();
  const { config, update } = cfg;

  const summary = [
    `${config.seats} seat${config.seats > 1 ? 's' : ''}`,
    SHAPE_LABELS[config.shape],
    ARM_LABELS[config.arms],
    LEG_LABELS[config.legs],
    cfg.fabric?.name,
    `About ${cfg.widthCm} cm wide`,
  ].filter(Boolean);

  return (
    <>
      <Seo
        title="Build your sofa"
        description="Pick seats, shape, arms, legs and fabric. See your sofa live, its width and an estimated price, then send it to us on WhatsApp or ask for a call back."
        path="/build"
        jsonLd={breadcrumbJsonLd(site, [
          { name: 'Home', path: '/' },
          { name: 'Build your sofa', path: '/build' },
        ])}
      />
      <section className="wrap pb-4 pt-8">
        <p className="eyebrow text-cobalt">Sofa planner</p>
        <h1 className="display h-page mt-3">Build your sofa</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">Four quick choices. Your sofa updates live. Share the link or send it to us when it feels right.</p>
      </section>

      <section className="wrap grid gap-8 py-8 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        {/* Stage (sticky on desktop) */}
        <div className="lg:sticky lg:top-28">
          <div className="clay rounded-[56px] bg-sky p-4 sm:p-5">
            <div className="dent relative overflow-hidden rounded-[44px] bg-sky-pale">
              <SofaStage
                config={config}
                fabric={cfg.shownFabric}
                pillow="#3A55D6"
                jellyKey={cfg.jellyKey}
                className="aspect-[4/3] w-full"
                svgClassName="h-[88%] w-[94%]"
                showHint
                title={`Your sofa: ${summary.join(', ')}`}
              />
              <div className="glass absolute left-4 top-4 rounded-full px-4 py-2 text-sm font-bold text-ink">≈ {cfg.widthCm} cm wide</div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4 rounded-[36px] bg-paper p-5 flat">
            <EstimateLine estimate={cfg.estimate} onQuote={() => openEnquiry(cfg.enquiryCtx)} />
            <div className="text-right">
              <p className="text-sm font-semibold text-muted">Delivery</p>
              <p className="max-w-[220px] text-sm">{s.deliveryLine}</p>
            </div>
          </div>
        </div>

        {/* Steps — clay configurator panel */}
        <div className="clay grid gap-9 rounded-[56px] bg-sky-pale p-6 sm:p-8">
          <Step n="1" title="How many seats?" id={`${uid}-s1`}>
            <div className="grid max-w-md grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((n) => (
                <SeatButton key={n} n={n} selected={config.seats === n} onClick={() => update({ seats: n })} />
              ))}
            </div>
          </Step>

          <Step n="2" title="Shape" id={`${uid}-s2`}>
            <div className="flex flex-wrap gap-3">
              {SHAPES.map((sh) => (
                <OptionButton key={sh} selected={config.shape === sh} onClick={() => update({ shape: sh })}>
                  {SHAPE_LABELS[sh]}
                </OptionButton>
              ))}
            </div>
          </Step>

          <Step n="3" title="Arms & legs" id={`${uid}-s3`}>
            <div className="flex flex-wrap gap-3" role="group" aria-label="Arms">
              {ARMS.map((a) => (
                <OptionButton key={a} selected={config.arms === a} onClick={() => update({ arms: a })}>
                  {ARM_LABELS[a]}
                </OptionButton>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label="Legs">
              {LEGS.map((l) => (
                <OptionButton key={l} selected={config.legs === l} onClick={() => update({ legs: l })}>
                  {LEG_LABELS[l]}
                </OptionButton>
              ))}
            </div>
          </Step>

          <Step n="4" title="Fabric or leather" id={`${uid}-s4`}>
            {cfg.fabrics.length > 0 ? (
              <>
                <SwatchRow fabrics={cfg.fabrics} value={cfg.fabric} onChange={cfg.pickFabric} />
                {cfg.fabric && (
                  <p className="mt-3 font-semibold" aria-live="polite">
                    {cfg.fabric.name} <span className="font-normal text-muted">· {MATERIAL_LABELS[cfg.fabric.material]}</span>
                  </p>
                )}
              </>
            ) : (
              <p className="text-muted">{cfg.fabricsLoading ? 'Loading fabrics…' : 'Tell us the fabric you like in your message and we will show you options.'}</p>
            )}
          </Step>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-w`} className="label">
                Your wall / space width (cm) <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id={`${uid}-w`}
                className="field"
                inputMode="numeric"
                placeholder={String(cfg.autoWidth)}
                value={cfg.customWidth}
                onChange={(e) => cfg.setCustomWidth(e.target.value.replace(/\D/g, '').slice(0, 4))}
              />
            </div>
            <div>
              <label htmlFor={`${uid}-room`} className="label">
                Room note <span className="font-normal text-muted">(optional)</span>
              </label>
              <input id={`${uid}-room`} className="field" maxLength={200} placeholder="Living room, corner wall…" value={cfg.roomNote} onChange={(e) => cfg.setRoomNote(e.target.value)} />
            </div>
          </div>
        </div>
      </section>

      {/* Your pick + send */}
      <section className="wrap pb-16" aria-labelledby="pick-title">
        <div className="grid gap-6 rounded-[60px] bg-navy p-4 sm:p-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="on-dark rounded-[48px] p-4 text-white sm:p-6">
            <p className="eyebrow text-butter">Your pick</p>
            <h2 id="pick-title" className="display mt-2 text-5xl">
              Send it to us
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {cfg.fabric && (
                <li className="chip">
                  <span aria-hidden="true" className="h-4 w-4 rounded-full border border-ink/20" style={{ background: cfg.fabric.hex }} />
                  {cfg.fabric.name}
                </li>
              )}
              {summary
                .filter((x) => x !== cfg.fabric?.name)
                .map((x) => (
                  <li key={x} className="chip">
                    {x}
                  </li>
                ))}
            </ul>
            <div className="mt-6">
              <EstimateLine estimate={cfg.estimate} onQuote={() => openEnquiry(cfg.enquiryCtx)} dark />
            </div>
          </div>
          <div className="rounded-[48px] bg-paper p-6 sm:p-8">
            <EnquiryForm ctx={cfg.enquiryCtx} showSummary={false} />
          </div>
        </div>
      </section>
    </>
  );
}

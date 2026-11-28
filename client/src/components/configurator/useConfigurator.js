import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useApi } from '../../lib/useApi.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { estimatePrice, hasPricing } from '../../lib/pricing.js';
import { clampConfig, DEFAULT_CONFIG, DEFAULT_FABRIC, sofaWidthCm } from '../../three/config.js';

/**
 * Configurator state. With syncUrl, every choice is mirrored in the query string
 * (?seats=3&shape=lshape&arms=round&legs=wood&fabric=<id>&w=280) so links are shareable.
 */
export function useConfigurator({ syncUrl = false, preferFabric } = {}) {
  const [params, setParams] = useSearchParams();
  const settings = useSettings();
  const { data: fabricsData, loading: fabricsLoading } = useApi('/fabrics', { critical: false });
  const fabrics = useMemo(() => fabricsData || [], [fabricsData]);

  const fromUrl = syncUrl
    ? clampConfig({
        seats: params.get('seats'),
        shape: params.get('shape'),
        arms: params.get('arms'),
        legs: params.get('legs'),
      })
    : null;

  const [config, setConfig] = useState(() => fromUrl || { ...DEFAULT_CONFIG });
  const [fabricId, setFabricId] = useState(() => (syncUrl ? params.get('fabric') || '' : ''));
  const [customWidth, setCustomWidth] = useState(() => {
    const w = syncUrl ? Number(params.get('w')) : 0;
    return w >= 60 && w <= 1200 ? String(w) : '';
  });
  const [roomNote, setRoomNote] = useState('');

  const fabric = useMemo(() => {
    if (!fabrics.length) return null;
    return (
      fabrics.find((f) => f._id === fabricId) ||
      (preferFabric && fabrics.find((f) => f.name.toLowerCase() === preferFabric.toLowerCase())) ||
      fabrics[0]
    );
  }, [fabrics, fabricId, preferFabric]);

  // Mirror to URL (replace: no history spam).
  useEffect(() => {
    if (!syncUrl) return;
    const next = new URLSearchParams(params);
    next.set('seats', String(config.seats));
    next.set('shape', config.shape);
    next.set('arms', config.arms);
    next.set('legs', config.legs);
    if (fabric?._id) next.set('fabric', fabric._id);
    if (customWidth) next.set('w', customWidth);
    else next.delete('w');
    if (next.toString() !== params.toString()) setParams(next, { replace: true, preventScrollReset: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncUrl, config, fabric?._id, customWidth]);

  const update = useCallback((patch) => {
    setConfig((c) => {
      const n = clampConfig({ ...c, ...patch });
      if (patch.legs && !patch.legStyle) n.legStyle = patch.legs === 'black' ? 'block' : 'taper';
      return n;
    });
  }, []);

  const pickFabric = useCallback((f) => setFabricId(f._id), []);

  const pricing = settings.pricing;
  const estimate = useMemo(
    () => (hasPricing(pricing) ? estimatePrice(pricing, config, fabric?.priceFactor || 1) : null),
    [pricing, config, fabric]
  );
  const autoWidth = sofaWidthCm(config);
  const widthCm = customWidth ? Number(customWidth) : autoWidth;

  const shownFabric = fabric || DEFAULT_FABRIC;
  const jellyKey = `${config.seats}${config.shape}${config.arms}${config.legs}${shownFabric.hex}`;

  return {
    config,
    update,
    fabrics,
    fabricsLoading,
    fabric,
    shownFabric,
    pickFabric,
    estimate,
    autoWidth,
    widthCm,
    customWidth,
    setCustomWidth,
    roomNote,
    setRoomNote,
    jellyKey,
    enquiryCtx: {
      intent: 'custom',
      config: { ...config, widthCm, roomNote },
      fabric: fabric ? { name: fabric.name, hex: fabric.hex, material: fabric.material } : undefined,
      estimate: estimate || undefined,
    },
  };
}

export function buildQuery(config, fabric) {
  const q = new URLSearchParams({ seats: String(config.seats), shape: config.shape, arms: config.arms, legs: config.legs });
  if (fabric?._id) q.set('fabric', fabric._id);
  return q.toString();
}

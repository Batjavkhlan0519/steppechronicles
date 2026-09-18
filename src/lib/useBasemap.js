import { useEffect, useState } from 'react';
import { feature } from 'topojson-client';
import inlineTopo from 'basemap-inline';

// Natural Earth 1:50m хуурай газар (world-atlas@2) — public/ дотор өөрсдөө
// хадгалсан тул гадаад CDN-ээс хамаарахгүй. Нэг удаа ачаалж, бүх газрын
// зурагт хуваалцана. Ганц файлт бүтээцэд өгөгдөл шууд багтсан ирнэ.
let cache = inlineTopo ? feature(inlineTopo, inlineTopo.objects.land) : null;
let pending = null;

export function loadBasemap() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}land-50m.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`basemap ${r.status}`);
        return r.json();
      })
      .then((topo) => {
        cache = feature(topo, topo.objects.land);
        return cache;
      })
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
}

export function useBasemap() {
  const [land, setLand] = useState(cache);
  useEffect(() => {
    if (cache) return undefined;
    let live = true;
    loadBasemap()
      .then((l) => { if (live) setLand(l); })
      .catch((err) => console.error('basemap load failed', err));
    return () => { live = false; };
  }, []);
  return land;
}

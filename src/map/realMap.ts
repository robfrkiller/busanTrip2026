import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { DayItinerary } from '../data/itinerary';

export interface RealMapCallbacks {
  onSelectStop: (stopIndex: number) => void;
}

function buildCurvePoints(a: [number, number], b: [number, number], steps = 36): [number, number][] {
  const pts: [number, number][] = [];
  const midLat = (a[0] + b[0]) / 2;
  const midLng = (a[1] + b[1]) / 2;
  const dx = b[1] - a[1];
  const dy = b[0] - a[0];
  const offsetLat = midLat + dx * 0.12;
  const offsetLng = midLng - dy * 0.12;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * a[0] + 2 * inv * t * offsetLat + t * t * b[0];
    const lng = inv * inv * a[1] + 2 * inv * t * offsetLng + t * t * b[1];
    pts.push([lat, lng]);
  }
  return pts;
}

function isFlightPair(idA: string, idB: string): boolean {
  const aKhh = idA.includes('khh');
  const aPus = idA.includes('pus');
  const bKhh = idB.includes('khh');
  const bPus = idB.includes('pus');
  return (aKhh && bPus) || (aPus && bKhh);
}

export class RealMapController {
  private container: HTMLElement;
  private map: L.Map;
  private routeLayer = L.layerGroup();
  private stopMarkers: L.Marker[] = [];
  private dogMarker: L.Marker | null = null;
  private activeStopId = '';
  private followDogs = false;
  private flightRaf = 0;
  private callbacks: RealMapCallbacks;

  constructor(container: HTMLElement, callbacks: RealMapCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.map = L.map(container, {
      center: [35.1578, 129.06],
      zoom: 12,
      zoomControl: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    this.routeLayer.addTo(this.map);
    this.map.on('dragstart', () => {
      this.followDogs = false;
    });
  }

  setVisible(visible: boolean) {
    this.container.classList.toggle('active', visible);
    if (visible) {
      // Leaflet needs a quick size recalculation after becoming visible
      window.setTimeout(() => this.map.invalidateSize(), 60);
    }
  }

  setDay(day: DayItinerary, stopIndex: number) {
    this.routeLayer.clearLayers();
    this.stopMarkers = [];
    this.dogMarker = null;
    cancelAnimationFrame(this.flightRaf);

    // Draw route lines between consecutive stops
    for (let i = 0; i < day.stops.length - 1; i++) {
      const a = day.stops[i];
      const b = day.stops[i + 1];
      if (isFlightPair(a.id, b.id)) {
        const arc = buildCurvePoints(a.latLng, b.latLng);
        L.polyline(arc, {
          color: '#38bdf8',
          weight: 4,
          dashArray: '10 8',
          opacity: 0.9
        }).addTo(this.routeLayer);
      } else {
        L.polyline([a.latLng, b.latLng], {
          color: '#22c55e',
          weight: 5,
          dashArray: '8 6',
          opacity: 0.9
        }).addTo(this.routeLayer);
      }
    }

    // Create clickable numbered pixel markers
    day.stops.forEach((stop, idx) => {
      const icon = L.divIcon({
        className: 'osm-stop-wrapper',
        html: `<div class="osm-stop-pin ${idx === stopIndex ? 'active' : ''}" style="background:${stop.badgeColor}">
          <span>${idx + 1}</span>
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const marker = L.marker(stop.latLng, { icon })
        .addTo(this.routeLayer)
        .on('click', () => this.callbacks.onSelectStop(idx));

      marker.bindTooltip(`${stop.icon} ${stop.name}`, {
        direction: 'top',
        offset: [0, -14],
        className: 'osm-pixel-tooltip'
      });

      this.stopMarkers.push(marker);
    });

    // Place the adorable dog duo marker at the active stop
    const activeStop = day.stops[stopIndex];
    this.activeStopId = activeStop.id;
    this.dogMarker = L.marker(activeStop.latLng, {
      zIndexOffset: 1000,
      icon: this.createDogIcon(false)
    }).addTo(this.routeLayer);

    // Fit bounds cleanly when changing days (if KHH is in the day, fit comfortably)
    const bounds = L.latLngBounds(day.stops.map((s) => s.latLng));
    this.map.fitBounds(bounds, { padding: [90, 90], maxZoom: 14 });
  }

  focusStop(day: DayItinerary, stopIndex: number) {
    const prevId = this.activeStopId;
    const stop = day.stops[stopIndex];
    this.activeStopId = stop.id;

    // Highlight active numbered marker
    this.stopMarkers.forEach((m, idx) => {
      const s = day.stops[idx];
      m.setIcon(
        L.divIcon({
          className: 'osm-stop-wrapper',
          html: `<div class="osm-stop-pin ${idx === stopIndex ? 'active' : ''}" style="background:${s.badgeColor}">
            <span>${idx + 1}</span>
          </div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        })
      );
    });

    if (!this.dogMarker) return;
    cancelAnimationFrame(this.flightRaf);

    const prevStop = day.stops.find((s) => s.id === prevId);
    if (prevStop && prevStop.id !== stop.id) {
      const startLatLng = this.dogMarker.getLatLng();
      const startPt: [number, number] = [startLatLng.lat, startLatLng.lng];
      const isFlight = isFlightPair(prevStop.id, stop.id);
      const duration = 2000;
      const startTime = performance.now();

      if (isFlight) {
        const arc = buildCurvePoints(startPt, stop.latLng, 120);
        this.dogMarker.setIcon(this.createDogIcon(true));
        const step = (now: number) => {
          const p = Math.min(1, (now - startTime) / duration);
          // Linear constant-speed progression along the flight arc
          const fIdx = p * (arc.length - 1);
          const i0 = Math.floor(fIdx);
          const i1 = Math.min(arc.length - 1, i0 + 1);
          const frac = fIdx - i0;
          const lat = arc[i0][0] + (arc[i1][0] - arc[i0][0]) * frac;
          const lng = arc[i0][1] + (arc[i1][1] - arc[i0][1]) * frac;
          this.dogMarker?.setLatLng([lat, lng]);
          if (this.followDogs) {
            this.map.panTo([lat, lng], { animate: false });
          }
          if (p < 1) {
            this.flightRaf = requestAnimationFrame(step);
          } else {
            this.dogMarker?.setIcon(this.createDogIcon(false));
            this.dogMarker?.setLatLng(stop.latLng);
          }
        };
        this.flightRaf = requestAnimationFrame(step);
      } else {
        // Linear constant-speed movement over 2 seconds on land
        this.dogMarker.setIcon(this.createDogIcon(false));
        const step = (now: number) => {
          const p = Math.min(1, (now - startTime) / duration);
          const lat = startPt[0] + (stop.latLng[0] - startPt[0]) * p;
          const lng = startPt[1] + (stop.latLng[1] - startPt[1]) * p;
          this.dogMarker?.setLatLng([lat, lng]);
          if (this.followDogs) {
            this.map.panTo([lat, lng], { animate: false });
          }
          if (p < 1) {
            this.flightRaf = requestAnimationFrame(step);
          } else {
            this.dogMarker?.setLatLng(stop.latLng);
          }
        };
        this.flightRaf = requestAnimationFrame(step);
      }
    } else {
      this.dogMarker.setIcon(this.createDogIcon(false));
      this.dogMarker.setLatLng(stop.latLng);
      if (this.followDogs) {
        this.map.panTo(stop.latLng, { animate: true });
      }
    }
    // Keep zoom level unchanged; only pan if user enabled dog-following mode!
  }

  focusDogs() {
    if (!this.dogMarker) return;
    this.followDogs = true;
    // Keep the user's current zoom level unchanged!
    this.map.panTo(this.dogMarker.getLatLng(), { animate: true });
  }

  panBy(dx: number, dy: number) {
    if (dx === 0 && dy === 0) return;
    this.followDogs = false;
    this.map.panBy([dx, dy], { animate: false });
  }

  private createDogIcon(flying: boolean) {
    const html = flying
      ? `<div class="osm-dog-badge flying">✈️ 🐕🐶</div>`
      : `<div class="osm-dog-badge">🐕🐶</div>`;
    return L.divIcon({
      className: 'osm-dog-wrapper',
      html,
      iconSize: [72, 34],
      iconAnchor: [36, 42]
    });
  }

  dispose() {
    cancelAnimationFrame(this.flightRaf);
    this.map.remove();
  }
}

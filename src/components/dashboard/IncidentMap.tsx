import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { IncidentCluster, FieldCrew } from '../../types';

interface IncidentMapProps {
  incidents: IncidentCluster[];
  crews: FieldCrew[];
  selectedIncidentId?: string;
  onSelectIncident: (id: string) => void;
  showSensitiveZones: boolean;
  showHotspots: boolean;
}

export const IncidentMap: React.FC<IncidentMapProps> = ({
  incidents,
  crews,
  selectedIncidentId,
  onSelectIncident,
  showSensitiveZones,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      // Center around Delhi municipal grid default
      const map = L.map(mapContainerRef.current, {
        center: [28.6145, 77.2150],
        zoom: 13,
        zoomControl: false,
      });

      // Dark Mode Tile Layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      // Add Zoom Control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      leafletMapRef.current = map;
      markersGroupRef.current = L.layerGroup().addTo(map);
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Update map markers whenever incidents, crews, or selected item changes
  useEffect(() => {
    const map = leafletMapRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // 1. Render Sensitive Zone overlays if enabled (Schools, Hospitals, Waterways)
    if (showSensitiveZones) {
      const sensitiveZones = [
        { lat: 28.6280, lng: 77.2250, radius: 400, name: '🏫 St. Mary School Safety Zone' },
        { lat: 28.6145, lng: 77.2100, radius: 500, name: '🌊 Yamuna Canal Buffer Zone' },
        { lat: 28.6380, lng: 77.2020, radius: 450, name: '🏥 City Hospital Buffer Zone' },
      ];

      sensitiveZones.forEach(zone => {
        L.circle([zone.lat, zone.lng], {
          radius: zone.radius,
          color: '#38bdf8',
          fillColor: '#0284c7',
          fillOpacity: 0.15,
          weight: 1.5,
          dashArray: '4, 4',
        })
        .bindTooltip(zone.name, { sticky: true, className: 'dark-tooltip' })
        .addTo(markersGroup);
      });
    }

    // 2. Render Incident Cluster Markers
    incidents.forEach((inc) => {
      const lat = inc.primaryReport.location.latitude;
      const lng = inc.primaryReport.location.longitude;
      const isSelected = inc.id === selectedIncidentId;
      const isCritical = inc.priority.tier === 'CRITICAL';
      const isHigh = inc.priority.tier === 'HIGH';

      let pinColor = '#22c55e'; // Green for Low
      if (isCritical) pinColor = '#ef4444'; // Red
      else if (isHigh) pinColor = '#f97316'; // Orange
      else if (inc.priority.tier === 'MEDIUM') pinColor = '#eab308'; // Yellow

      const iconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          ${isCritical ? '<div class="absolute w-8 h-8 rounded-full bg-red-500/40 animate-ping"></div>' : ''}
          <div className="w-8 h-8 rounded-full shadow-2xl flex items-center justify-center font-bold text-xs text-white border-2" 
               style="background-color: ${pinColor}; border-color: ${isSelected ? '#ffffff' : '#0f172a'}; width: ${isSelected ? '36px' : '30px'}; height: ${isSelected ? '36px' : '30px'}; transform: scale(${isSelected ? 1.2 : 1}); transition: all 0.3s ease;">
            <span class="font-mono text-[11px] font-extrabold">${inc.priority.finalScore}</span>
          </div>
          ${inc.duplicateCount > 1 ? `
            <div class="absolute -top-1.5 -right-1.5 bg-slate-900 text-teal-300 font-mono font-bold text-[9px] px-1 rounded-full border border-teal-500/60 shadow">
              ${inc.duplicateCount}x
            </div>
          ` : ''}
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-leaflet-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L.marker([lat, lng], { icon: customIcon });

      // Popup Content
      const popupHtml = `
        <div class="p-1 space-y-2 text-slate-100 min-w-[200px]">
          <div class="flex items-center justify-between border-b border-slate-700 pb-1.5">
            <span class="font-mono text-xs text-emerald-400 font-bold">${inc.clusterCode}</span>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold" style="background-color: ${pinColor}30; color: ${pinColor}; border: 1px solid ${pinColor}60">
              ${inc.priority.tier} (${inc.priority.finalScore})
            </span>
          </div>

          <div class="text-xs font-bold">${inc.title}</div>
          <div class="text-[11px] text-slate-400 font-mono">Type: ${inc.aiDetection.primaryCategory}</div>
          <div class="text-[11px] text-slate-400">Vol: ${inc.aiDetection.volumeCategory} (~${inc.aiDetection.estimatedVolumeM3} m³)</div>

          <button id="btn-inspect-${inc.id}" class="w-full mt-2 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow transition cursor-pointer">
            Inspect Incident →
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 260 });

      marker.on('click', () => {
        onSelectIncident(inc.id);
      });

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-inspect-${inc.id}`);
        if (btn) {
          btn.onclick = () => onSelectIncident(inc.id);
        }
      });

      marker.addTo(markersGroup);
    });

    // 3. Render Field Crew Markers
    crews.forEach((crew) => {
      const crewIconHtml = `
        <div class="w-7 h-7 rounded-full bg-teal-500 border-2 border-slate-900 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-teal-500/50">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>
        </div>
      `;

      const crewIcon = L.divIcon({
        html: crewIconHtml,
        className: 'crew-leaflet-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      L.marker([crew.currentLat, crew.currentLng], { icon: crewIcon })
        .bindTooltip(`🚜 ${crew.name} (${crew.available ? 'AVAILABLE' : 'DISPATCHED'})`, { sticky: true })
        .addTo(markersGroup);
    });

  }, [incidents, crews, selectedIncidentId, showSensitiveZones]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl min-h-[420px]">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
};

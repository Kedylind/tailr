import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import { type Place } from "@/lib/api";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const createCustomIcon = (isSelected: boolean, placeType?: string) => {
  const size = isSelected ? 44 : 36;
  const color = isSelected ? '#9B2335' : '#9B2335';
  const opacity = isSelected ? 1 : 0.85;
  const scale = isSelected ? 1.1 : 1;
  const shadow = isSelected 
    ? 'drop-shadow(0 4px 12px rgba(155, 35, 53, 0.4))' 
    : 'drop-shadow(0 2px 6px rgba(0,0,0,0.15))';
  
  const getIcon = (type?: string) => {
    switch(type?.toLowerCase()) {
      case 'bar':
      case 'cocktail bar':
      case 'speakeasy':
        return `<path d="M8 3L12 9H4L8 3ZM7 10H9V12H7V10Z" fill="#fdfbf7" transform="translate(4, 5) scale(1.2)"/>`;
      case 'restaurant':
        return `<circle cx="12" cy="10" r="4" fill="none" stroke="#fdfbf7" stroke-width="1.5"/>`;
      case 'cafe':
      case 'coffee shop':
        return `<path d="M5 8h8a2 2 0 012 2v1a2 2 0 01-2 2H5a2 2 0 01-2-2v-1a2 2 0 012-2z M13 9h1a2 2 0 012 2v0a2 2 0 01-2 2h-1" fill="none" stroke="#fdfbf7" stroke-width="1.3" transform="translate(1, 0)"/>`;
      case 'gym':
      case 'fitness':
        return `<path d="M6 10h12M4 8v4M20 8v4M7 7v6M17 7v6" stroke="#fdfbf7" stroke-width="1.5" stroke-linecap="round"/>`;
      default:
        return `<circle cx="12" cy="10" r="2.5" fill="#fdfbf7"/>`;
    }
  };

  const svg = `
    <svg width="${size}" height="${size * 1.3}" viewBox="0 0 24 31" xmlns="http://www.w3.org/2000/svg" style="filter: ${shadow}; transform: scale(${scale}); transition: all 0.3s ease;">
      <defs>
        <linearGradient id="pinGradient${isSelected ? 'Selected' : ''}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${isSelected ? '#B83A4D' : '#A8384A'};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color};stop-opacity:1" />
        </linearGradient>
      </defs>
      <path 
        d="M12 0C5.373 0 0 5.373 0 12c0 9 12 19 12 19s12-10 12-19c0-6.627-5.373-12-12-12z" 
        fill="url(#pinGradient${isSelected ? 'Selected' : ''})"
        opacity="${opacity}"
      />
      ${isSelected ? `<circle cx="12" cy="12" r="11" fill="none" stroke="#fdfbf7" stroke-width="1.5" opacity="0.3"/>` : ''}
      ${getIcon(placeType)}
    </svg>
  `;

  return L.divIcon({
    className: 'custom-marker',
    html: svg,
    iconSize: [size, size * 1.3],
    iconAnchor: [size / 2, size * 1.3],
    popupAnchor: [0, -size * 1.3]
  });
};

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function MapController({ center, targetZoom = 14 }: { center: [number, number]; targetZoom?: number }) {
  const map = useMap();
  const prevCenterRef = useRef<[number, number] | null>(null);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    if (isAnimatingRef.current) return;
    
    const prevCenter = prevCenterRef.current;
    
    if (prevCenter) {
      const distance = getDistance(prevCenter[0], prevCenter[1], center[0], center[1]);
      
      if (distance > 50) {
        isAnimatingRef.current = true;
        
        let zoomOutLevel = 6;
        if (distance > 500) zoomOutLevel = 5;
        if (distance > 1000) zoomOutLevel = 4;
        if (distance > 2000) zoomOutLevel = 3;
        
        map.flyTo(map.getCenter(), zoomOutLevel, {
          animate: true,
          duration: 0.3,
          easeLinearity: 0.8
        });
        
        map.once('zoomend', () => {
          map.flyTo(center, targetZoom, {
            animate: true,
            duration: 0.6,
            easeLinearity: 0.3
          });
          
          map.once('moveend', () => {
            isAnimatingRef.current = false;
          });
        });
        
      } else if (distance > 0.01) {
        map.flyTo(center, map.getZoom(), {
          animate: true,
          duration: 0.4
        });
      }
    } else {
      map.setView(center, targetZoom);
    }
    
    prevCenterRef.current = center;
  }, [center, map, targetZoom]);

  return null;
}

interface MapViewProps {
  places: Place[];
  selectedPlaceId?: string | null;
  onSelectPlace: (place: Place) => void;
  center?: [number, number];
}

export default function MapView({ places, selectedPlaceId, onSelectPlace, center = [40.730610, -73.935242] }: MapViewProps) {
  return (
    <div className="w-full h-full relative z-0 bg-[#f8f6f1]">
      <MapContainer 
        center={center} 
        zoom={14} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
        zoomSnap={0.1}
        zoomDelta={0.5}
        zoomAnimation={true}
        fadeAnimation={true}
        maxZoom={18}
        minZoom={10}
      >
        <TileLayer
          attribution='&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>'
          url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
          keepBuffer={4}
        />

        <MapController center={center} targetZoom={14} />

        {places
          .filter(place => place.latitude && place.longitude)
          .map((place) => (
            <Marker 
              key={place.id} 
              position={[place.latitude, place.longitude]}
              icon={createCustomIcon(selectedPlaceId === place.id, place.type)}
              eventHandlers={{
                click: () => onSelectPlace(place),
              }}
            >
            </Marker>
          ))}
      </MapContainer>
      
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#fdfbf7] to-transparent pointer-events-none z-[400]" />
      
      <style>{`
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-container {
          background: #f8f6f1;
          font-family: 'Inter', sans-serif;
        }
        .leaflet-tile {
          filter: saturate(0.85) brightness(1.02) contrast(0.95);
        }
        .leaflet-control-attribution {
          background: rgba(253, 251, 247, 0.8) !important;
          backdrop-filter: blur(4px);
          font-size: 9px;
          padding: 2px 6px;
          border-radius: 4px;
          margin: 8px !important;
        }
        .leaflet-control-attribution a {
          color: #9B2335;
        }
      `}</style>
    </div>
  );
}

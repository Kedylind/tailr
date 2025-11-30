import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { type Place } from "@/lib/api";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icon in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const CustomIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/markers-default/violet/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const SelectedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/markers-default/cyan/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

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

function MapController({ center, targetZoom = 13 }: { center: [number, number]; targetZoom?: number }) {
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
        
        const midLat = (prevCenter[0] + center[0]) / 2;
        const midLng = (prevCenter[1] + center[1]) / 2;
        
        let zoomOutLevel = 5;
        if (distance > 1000) zoomOutLevel = 4;
        if (distance > 2000) zoomOutLevel = 3;
        
        map.flyTo([midLat, midLng], zoomOutLevel, {
          animate: true,
          duration: 0.8,
          easeLinearity: 0.5
        });
        
        setTimeout(() => {
          map.flyTo(center, targetZoom, {
            animate: true,
            duration: 0.8,
            easeLinearity: 0.3
          });
          
          setTimeout(() => {
            isAnimatingRef.current = false;
          }, 850);
        }, 850);
        
      } else if (distance > 0.01) {
        map.flyTo(center, map.getZoom(), {
          animate: true,
          duration: 0.5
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
    <div className="w-full h-full relative z-0 bg-[#fdfbf7]">
      <MapContainer 
        center={center} 
        zoom={13} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
        zoomSnap={0.5}
        zoomAnimation={true}
        fadeAnimation={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <MapController center={center} targetZoom={13} />

        {places
          .filter(place => place.latitude && place.longitude)
          .map((place) => (
            <Marker 
              key={place.id} 
              position={[place.latitude, place.longitude]}
              icon={selectedPlaceId === place.id ? SelectedIcon : CustomIcon}
              eventHandlers={{
                click: () => onSelectPlace(place),
              }}
            >
            </Marker>
          ))}
      </MapContainer>
      
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white via-white/50 to-transparent pointer-events-none z-[400]" />
    </div>
  );
}

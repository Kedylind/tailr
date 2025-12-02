import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMap, Circle } from "react-leaflet";
import { type Place } from "@/lib/api";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Navigation } from "lucide-react";

const createCustomIcon = (isSelected: boolean, placeType?: string) => {
  const size = isSelected ? 36 : 28;
  const primaryColor = isSelected ? '#9B2335' : '#8B7355';
  const strokeColor = isSelected ? '#9B2335' : '#A89B8C';
  
  const svg = `
    <svg width="${size}" height="${size * 1.3}" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="pinShadow${isSelected ? 'Sel' : ''}" x="-30%" y="-10%" width="160%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="${isSelected ? 3 : 1.5}" flood-color="rgba(0,0,0,${isSelected ? 0.25 : 0.12})"/>
        </filter>
      </defs>
      <path 
        d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22c0-7.732-6.268-14-14-14z" 
        fill="${primaryColor}"
        stroke="${isSelected ? 'white' : strokeColor}"
        stroke-width="${isSelected ? 2 : 1}"
        filter="url(#pinShadow${isSelected ? 'Sel' : ''})"
      />
      ${isSelected ? `
        <path d="M14 8l1.5 3.5 3.5 1.5-3.5 1.5L14 18l-1.5-3.5L9 13l3.5-1.5L14 8z" fill="white"/>
      ` : `
        <circle cx="14" cy="12" r="4" fill="white" opacity="0.9"/>
      `}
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

const createUserLocationIcon = () => {
  const svg = `
    <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="9" fill="rgba(107, 122, 144, 0.15)" stroke="rgba(107, 122, 144, 0.3)" stroke-width="1"/>
      <circle cx="10" cy="10" r="5" fill="#6B7A90" stroke="white" stroke-width="2"/>
    </svg>
  `;

  return L.divIcon({
    className: 'user-location-marker',
    html: svg,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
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

function LocationButton({ userLocation, onLocate }: { userLocation: [number, number] | null; onLocate: () => void }) {
  const map = useMap();
  
  const handleClick = () => {
    if (userLocation) {
      map.flyTo(userLocation, 15, { animate: true, duration: 0.5 });
    } else {
      onLocate();
    }
  };

  return null;
}

interface MapViewProps {
  places: Place[];
  selectedPlaceId?: string | null;
  onSelectPlace: (place: Place) => void;
  center?: [number, number];
}

export default function MapView({ places, selectedPlaceId, onSelectPlace, center = [40.730610, -73.935242] }: MapViewProps) {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
          setLocationError(null);
        },
        (error) => {
          console.log('Geolocation error:', error.message);
          setLocationError(error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );

      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 30000 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const handleLocateMe = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.flyTo(userLocation, 15, { animate: true, duration: 0.5 });
    } else if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc: [number, number] = [position.coords.latitude, position.coords.longitude];
          setUserLocation(loc);
          if (mapRef.current) {
            mapRef.current.flyTo(loc, 15, { animate: true, duration: 0.5 });
          }
        },
        (error) => {
          console.log('Location error:', error.message);
        }
      );
    }
  };

  return (
    <div className="w-full h-full relative z-0 bg-[#F8F6F3]" style={{ marginBottom: '90px' }}>
      <MapContainer 
        center={center} 
        zoom={14} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
        zoomSnap={0.25}
        zoomDelta={0.5}
        zoomAnimation={true}
        fadeAnimation={true}
        maxZoom={18}
        minZoom={11}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          keepBuffer={4}
        />

        <MapController center={center} targetZoom={14} />

        {userLocation && (
          <>
            <Circle
              center={userLocation}
              radius={40}
              pathOptions={{
                color: '#6B7A90',
                fillColor: '#6B7A90',
                fillOpacity: 0.08,
                weight: 1
              }}
            />
            <Marker
              position={userLocation}
              icon={createUserLocationIcon()}
              zIndexOffset={1000}
            />
          </>
        )}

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

      {/* Locate Me Button - Minimal Style */}
      <button
        onClick={handleLocateMe}
        className="absolute top-4 right-4 z-[500] w-9 h-9 bg-white/90 backdrop-blur-sm rounded-xl shadow-sm border border-black/5 flex items-center justify-center hover:bg-white transition-all"
        data-testid="button-locate-me"
      >
        <Navigation className={`h-4 w-4 ${userLocation ? 'text-[#6B7A90]' : 'text-gray-400'}`} />
      </button>
      
      <style>{`
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        .user-location-marker {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-container {
          background: #F8F6F3;
          font-family: 'Inter', sans-serif;
        }
        .leaflet-control-attribution {
          background: rgba(255, 255, 255, 0.8) !important;
          backdrop-filter: blur(8px);
          font-size: 8px;
          padding: 3px 8px;
          border-radius: 6px;
          margin: 8px !important;
          color: #9B9B9B;
          border: none !important;
          box-shadow: none !important;
        }
        .leaflet-control-attribution a {
          color: #8B7355;
        }
      `}</style>
    </div>
  );
}

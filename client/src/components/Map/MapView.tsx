import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMap, Circle } from "react-leaflet";
import { type Place } from "@/lib/api";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Navigation } from "lucide-react";

const createCustomIcon = (isSelected: boolean, placeType?: string) => {
  const size = isSelected ? 40 : 32;
  const color = '#9B2335';
  const scale = isSelected ? 1.15 : 1;
  
  const svg = `
    <svg width="${size}" height="${size * 1.25}" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" style="transform: scale(${scale}); transition: transform 0.2s ease;">
      <defs>
        <filter id="shadow${isSelected ? 'Sel' : ''}" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="${isSelected ? 3 : 2}" stdDeviation="${isSelected ? 4 : 2}" flood-color="rgba(0,0,0,${isSelected ? 0.3 : 0.2})"/>
        </filter>
      </defs>
      <path 
        d="M16 0C7.163 0 0 7.163 0 16c0 12 16 24 16 24s16-12 16-24c0-8.837-7.163-16-16-16z" 
        fill="${color}"
        filter="url(#shadow${isSelected ? 'Sel' : ''})"
      />
      <circle cx="16" cy="14" r="${isSelected ? 6 : 5}" fill="#fdfbf7"/>
      ${isSelected ? `<circle cx="16" cy="14" r="2.5" fill="${color}"/>` : ''}
    </svg>
  `;

  return L.divIcon({
    className: 'custom-marker',
    html: svg,
    iconSize: [size, size * 1.25],
    iconAnchor: [size / 2, size * 1.25],
    popupAnchor: [0, -size * 1.25]
  });
};

const createUserLocationIcon = () => {
  const svg = `
    <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="rgba(59, 130, 246, 0.2)" stroke="rgba(59, 130, 246, 0.4)" stroke-width="1"/>
      <circle cx="12" cy="12" r="6" fill="#3B82F6" stroke="white" stroke-width="2"/>
    </svg>
  `;

  return L.divIcon({
    className: 'user-location-marker',
    html: svg,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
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
    <div className="w-full h-full relative z-0 bg-[#f5f3ef]">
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
        minZoom={10}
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
              radius={50}
              pathOptions={{
                color: '#3B82F6',
                fillColor: '#3B82F6',
                fillOpacity: 0.1,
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

      {/* Locate Me Button */}
      <button
        onClick={handleLocateMe}
        className="absolute top-4 right-4 z-[500] w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
        data-testid="button-locate-me"
      >
        <Navigation className={`h-5 w-5 ${userLocation ? 'text-[#3B82F6]' : 'text-gray-500'}`} />
      </button>
      
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#fdfbf7] to-transparent pointer-events-none z-[400]" />
      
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
          background: #f5f3ef;
          font-family: 'Inter', sans-serif;
        }
        .leaflet-control-attribution {
          background: rgba(253, 251, 247, 0.9) !important;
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

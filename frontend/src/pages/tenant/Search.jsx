import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import PropertyCard from '../../components/PropertyCard';
import { Search as SearchIcon, Map as MapIcon, List, Filter } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix for default leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    type: searchParams.get('type') || '',
    gender: searchParams.get('gender') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  });

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val) query.append(key, val);
      });
      setSearchParams(query);
      const { data } = await api.get(`/properties?${query.toString()}`);
      setProperties(data.properties);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  
  const handleSearch = (e) => {
    e.preventDefault();
    fetchProperties();
  };

  // Determine map center based on first property or default to India center
  const mapCenter = properties.length > 0 && properties[0].location?.coordinates
    ? [properties[0].location.coordinates[1], properties[0].location.coordinates[0]] // [lat, lng]
    : [20.5937, 78.9629];
  const mapZoom = properties.length > 0 ? 12 : 4;

  return (
    <div className="page" style={{ padding: 0 }}>
      {/* Search Bar & Filters */}
      <div style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', padding: '24px 0', position: 'sticky', top: '72px', zIndex: 40 }}>
        <div className="container">
          <form onSubmit={handleSearch} className="flex gap-4 items-end flex-wrap">
            <div className="form-group" style={{ flex: 2, minWidth: '200px' }}>
              <label className="form-label">Search / Locality</label>
              <div style={{ position: 'relative' }}>
                <SearchIcon size={18} style={{ position: 'absolute', top: '14px', left: '16px', color: 'var(--text-muted)' }} />
                <input type="text" name="search" value={filters.search} onChange={handleFilterChange} className="form-input" style={{ paddingLeft: '44px' }} placeholder="Search by name, city, locality..." />
              </div>
            </div>
            
            <div className="form-group" style={{ flex: 1, minWidth: '150px' }}>
              <label className="form-label">Property Type</label>
              <select name="type" value={filters.type} onChange={handleFilterChange} className="form-input">
                <option value="">Any</option>
                <option value="pg">PG / Paying Guest</option>
                <option value="hostel">Hostel</option>
                <option value="apartment">Apartment</option>
              </select>
            </div>

            <div className="form-group" style={{ flex: 1, minWidth: '150px' }}>
              <label className="form-label">Gender</label>
              <select name="gender" value={filters.gender} onChange={handleFilterChange} className="form-input">
                <option value="">Any</option>
                <option value="male">Male Only</option>
                <option value="female">Female Only</option>
                <option value="co-ed">Co-ed</option>
              </select>
            </div>

            <div className="form-group" style={{ flex: 1, minWidth: '120px' }}>
              <label className="form-label">Max Price</label>
              <input type="number" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} className="form-input" placeholder="₹" />
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', height: '48px' }}>
              Apply Filters
            </button>
          </form>
        </div>
      </div>

      <div className="container mt-4" style={{ paddingTop: '24px' }}>
        <div className="flex justify-between items-center mb-4">
          <h2 style={{ fontSize: '1.5rem' }}>{properties.length} Properties Found</h2>
          <div className="flex bg-card2 rounded" style={{ padding: '4px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }}>
            <button 
              onClick={() => setViewMode('grid')} 
              className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`} 
              style={{ borderRadius: '6px' }}>
              <List size={16} /> Grid
            </button>
            <button 
              onClick={() => setViewMode('map')} 
              className={`btn btn-sm ${viewMode === 'map' ? 'btn-primary' : 'btn-ghost'}`} 
              style={{ borderRadius: '6px' }}>
              <MapIcon size={16} /> Map
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner"></div></div>
        ) : (
          viewMode === 'grid' ? (
            <div className="grid grid-3">
              {properties.map(prop => (
                <PropertyCard key={prop._id} property={prop} />
              ))}
            </div>
          ) : (
            <div className="map-container" style={{ height: 'calc(100vh - 280px)' }}>
              <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {properties.map((prop) => {
                  if (!prop.location?.coordinates) return null;
                  return (
                    <Marker 
                      key={prop._id} 
                      position={[prop.location.coordinates[1], prop.location.coordinates[0]]}
                    >
                      <Popup>
                        <div style={{ padding: '4px', textAlign: 'center' }}>
                          <h4 style={{ margin: '0 0 4px', fontSize: '14px', fontFamily: 'Outfit' }}>{prop.name}</h4>
                          <p style={{ margin: 0, color: '#6366f1', fontWeight: 'bold' }}>₹{prop.priceRange?.min}</p>
                          <a href={`/property/${prop._id}`} target="_blank" className="text-primary mt-2" style={{ display: 'block', fontSize: '12px' }}>View Details</a>
                        </div>
                      </Popup>
                    </Marker>
                  )
                })}
              </MapContainer>
            </div>
          )
        )}
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { MapPin, Star, Users } from 'lucide-react';

export default function PropertyCard({ property }) {
  if (!property) return null;

  return (
    <div className="prop-card">
      <Link to={`/property/${property._id}`}>
        <img src={property.images?.[0] || 'https://via.placeholder.com/400x300'} alt={property.name} className="prop-card-img" />
        <div className="prop-card-body">
          <div className="flex justify-between items-start mb-2">
            <div>
              <div className="flex gap-2 mb-2">
                <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{property.type}</span>
                {property.gender !== 'co-ed' && <span className="badge badge-warning" style={{ textTransform: 'capitalize' }}>{property.gender}</span>}
              </div>
              <h3 className="prop-card-title">{property.name}</h3>
              <p className="prop-card-subtitle flex items-center gap-1"><MapPin size={12} /> {property.address?.city}, {property.address?.state}</p>
            </div>
            <div className="flex items-center gap-1 bg-card2 px-2 py-1 rounded" style={{ background: 'var(--bg-card2)', borderRadius: '6px' }}>
              <Star size={14} className="text-warning" fill="currentColor" />
              <span className="font-bold text-sm">{property.rating || 'New'}</span>
            </div>
          </div>
          
          <div className="divider" style={{ margin: '12px 0' }}></div>
          
          <div className="prop-card-footer">
            <div>
              <span className="text-xs text-muted">Starting from</span>
              <div className="prop-card-price">₹{property.priceRange?.min || 0}</div>
            </div>
            <div className="text-right text-xs text-muted">
              <div className="flex items-center gap-1 justify-end"><Users size={12} /> {property.availableRooms} rooms left</div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

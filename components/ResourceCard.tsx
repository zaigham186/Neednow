import Link from 'next/link';
import { ResourceOffer } from '@/lib/supabase';
import { MapPin, Calendar, Package, Phone } from 'lucide-react';

const categoryIcons: Record<string, string> = {
  Water: '💧',
  Food: '🍱',
  Charging: '🔌',
  Shelter: '🏠',
  Transport: '🚗',
  Medical: '🏥',
  Other: '📦',
};

export function ResourceCard({ resource }: { resource: ResourceOffer }) {
  const icon = categoryIcons[resource.category] || '📦';
  const date = new Date(resource.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: resource.created_at.split('-')[0] !== new Date().getFullYear().toString() ? 'numeric' : undefined,
  });

  return (
    <Link href={`/resources/${resource.id}`}>
      <div className="bg-white rounded-lg border border-gray-200 hover:border-emerald-300 hover:shadow-lg transition-all p-6 cursor-pointer h-full">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <span className="text-3xl">{icon}</span>
            <div>
              <h3 className="font-semibold text-lg text-navy">{resource.title}</h3>
              <p className="text-sm text-emerald-600 font-medium">{resource.category}</p>
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {resource.description}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-700 text-sm">
            <Package size={16} className="mr-2 text-emerald-600" />
            <span className="font-medium">{resource.quantity} available</span>
          </div>
          <div className="flex items-center text-gray-700 text-sm">
            <MapPin size={16} className="mr-2 text-emerald-600" />
            <span>{resource.location_name}</span>
          </div>
          <div className="flex items-center text-gray-700 text-sm">
            <Calendar size={16} className="mr-2 text-emerald-600" />
            <span>{date}</span>
          </div>
          {resource.contact_phone && (
            <div className="flex items-center text-gray-700 text-sm">
              <Phone size={16} className="mr-2 text-emerald-600" />
              <span>{resource.contact_phone}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              resource.status === 'available'
                ? 'bg-green-100 text-green-700'
                : resource.status === 'partially_fulfilled'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {resource.status.replace('_', ' ').charAt(0).toUpperCase() + resource.status.replace('_', ' ').slice(1)}
          </span>
          <span className="text-sm font-medium text-emerald-600">View →</span>
        </div>
      </div>
    </Link>
  );
}

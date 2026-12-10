'use client';

import { useEffect, useState } from 'react';
import { supabase, ResourceOffer } from '@/lib/supabase';
import { ResourceCard } from '@/components/ResourceCard';
import { CategoryFilter } from '@/components/CategoryFilter';
import { Search } from 'lucide-react';

export default function Home() {
  const [resources, setResources] = useState<ResourceOffer[]>([]);
  const [filteredResources, setFilteredResources] = useState<ResourceOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const { data, error: err } = await supabase
          .from('resource_offers')
          .select('*')
          .eq('status', 'available')
          .order('created_at', { ascending: false });

        if (err) throw err;
        setResources(data || []);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch resources';
        setError(message);
        console.error('Error fetching resources:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  useEffect(() => {
    let filtered = resources;

    if (selectedCategory) {
      filtered = filtered.filter((r) => r.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(query) ||
          r.description.toLowerCase().includes(query) ||
          r.location_name.toLowerCase().includes(query)
      );
    }

    setFilteredResources(filtered);
  }, [resources, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Hero Section */}
      <section className="bg-navy text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl sm:text-6xl font-bold mb-4">Help is closer than you think.</h1>
          <p className="text-xl text-gray-300 mb-8">
            Connect with resources and volunteers in your community. Find what you need, offer what you can.
          </p>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="bg-white border-b border-gray-200 py-8 px-4 sm:px-6 lg:px-8 sticky top-16 z-40">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by title, description, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>
          <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
        </div>
      </section>

      {/* Resources Grid */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
              <p className="font-medium">Error loading resources</p>
              <p className="text-sm">{error}</p>
              <p className="text-sm mt-2 text-red-700">
                Make sure your Supabase credentials are correct in .env.local
              </p>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
              <p className="mt-4 text-gray-600">Loading resources...</p>
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-gray-600">
                {resources.length === 0
                  ? 'No resources available yet. Be the first to offer help!'
                  : 'No resources match your search. Try different filters.'}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-gray-600 mb-6">
                Found <span className="font-semibold text-navy">{filteredResources.length}</span> available{' '}
                {filteredResources.length === 1 ? 'resource' : 'resources'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredResources.map((resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, ResourceOffer } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { AlertCircle, CheckCircle, MapPin, Calendar, Package, Phone, Loader } from 'lucide-react';

export default function ResourceDetailsPage({ params }: { params: { id: string } }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [resource, setResource] = useState<ResourceOffer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestQuantity, setRequestQuantity] = useState(1);
  const [requestMessage, setRequestMessage] = useState('');

  useEffect(() => {
    const fetchResource = async () => {
      try {
        const { data, error: err } = await supabase
          .from('resource_offers')
          .select('*')
          .eq('id', params.id)
          .single();

        if (err) throw err;
        setResource(data);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load resource';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchResource();
  }, [params.id]);

  const isOwner = user && resource && user.id === resource.provider_id;

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !resource) return;

    setSubmitting(true);

    try {
      if (requestQuantity > resource.quantity) {
        setError('Requested quantity exceeds available quantity');
        setSubmitting(false);
        return;
      }

      const { error: insertError } = await supabase.from('help_requests').insert([
        {
          offer_id: resource.id,
          requester_id: user.id,
          provider_id: resource.provider_id,
          message: requestMessage,
          quantity_requested: requestQuantity,
          status: 'pending',
        },
      ]);

      if (insertError) throw insertError;

      setRequestSuccess(true);
      setShowRequestForm(false);
      setRequestQuantity(1);
      setRequestMessage('');

      setTimeout(() => {
        setRequestSuccess(false);
        router.push('/');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading resource details...</p>
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-navy mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error || 'Resource not found'}</p>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-lg hover:bg-emerald-700"
          >
            Back to Resources
          </button>
        </div>
      </div>
    );
  }

  if (requestSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-navy mb-2">Request Submitted!</h2>
          <p className="text-gray-600">Your request has been sent to the provider. Redirecting...</p>
        </div>
      </div>
    );
  }

  const categoryIcons: Record<string, string> = {
    Water: '💧',
    Food: '🍱',
    Charging: '🔌',
    Shelter: '🏠',
    Transport: '🚗',
    Medical: '🏥',
    Other: '📦',
  };

  const icon = categoryIcons[resource.category] || '📦';
  const date = new Date(resource.created_at).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => router.back()}
          className="text-emerald-600 hover:text-emerald-700 font-medium mb-8 no-underline"
        >
          ← Back
        </button>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start space-x-4">
              <span className="text-5xl">{icon}</span>
              <div>
                <h1 className="text-3xl font-bold text-navy">{resource.title}</h1>
                <p className="text-emerald-600 font-medium mt-1">{resource.category}</p>
              </div>
            </div>
            <span
              className={`px-4 py-2 rounded-full font-medium ${
                resource.status === 'available'
                  ? 'bg-green-100 text-green-700'
                  : resource.status === 'partially_fulfilled'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {resource.status.replace('_', ' ').charAt(0).toUpperCase() + resource.status.replace('_', ' ').slice(1)}
            </span>
          </div>

          <div className="prose prose-sm max-w-none mb-8">
            <p className="text-gray-700 text-lg leading-relaxed">{resource.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-6 py-8 border-y border-gray-200">
            <div className="flex items-start space-x-3">
              <Package className="text-emerald-600 mt-1" size={20} />
              <div>
                <p className="text-gray-600 text-sm">Available Quantity</p>
                <p className="text-2xl font-bold text-navy">{resource.quantity}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <MapPin className="text-emerald-600 mt-1" size={20} />
              <div>
                <p className="text-gray-600 text-sm">Location</p>
                <p className="font-semibold text-navy">{resource.location_name}</p>
                {resource.latitude && resource.longitude && (
                  <p className="text-xs text-gray-500">
                    {resource.latitude.toFixed(4)}, {resource.longitude.toFixed(4)}
                  </p>
                )}
              </div>
            </div>

            {resource.contact_phone && (
              <div className="flex items-start space-x-3">
                <Phone className="text-emerald-600 mt-1" size={20} />
                <div>
                  <p className="text-gray-600 text-sm">Contact</p>
                  <p className="font-semibold text-navy">{resource.contact_phone}</p>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-3">
              <Calendar className="text-emerald-600 mt-1" size={20} />
              <div>
                <p className="text-gray-600 text-sm">Published</p>
                <p className="font-semibold text-navy">{date}</p>
              </div>
            </div>
          </div>

          {!authLoading && (
            <>
              {isOwner ? (
                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-800 text-sm">
                    <strong>Your Resource:</strong> This is a resource you published. Visit your{' '}
                    <button
                      onClick={() => router.push('/dashboard')}
                      className="text-blue-600 hover:text-blue-700 font-medium underline"
                    >
                      dashboard
                    </button>
                    {' '}to manage requests.
                  </p>
                </div>
              ) : !user ? (
                <div className="mt-8 flex space-x-4">
                  <button
                    onClick={() => router.push('/login')}
                    className="flex-1 bg-emerald-600 text-white font-semibold py-3 rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Sign In to Request
                  </button>
                  <button
                    onClick={() => router.push('/signup')}
                    className="flex-1 border-2 border-emerald-600 text-emerald-600 font-semibold py-3 rounded-lg hover:bg-emerald-50 transition-colors"
                  >
                    Sign Up to Request
                  </button>
                </div>
              ) : (
                <div className="mt-8">
                  {!showRequestForm ? (
                    <button
                      onClick={() => setShowRequestForm(true)}
                      className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      Request This Resource
                    </button>
                  ) : (
                    <form onSubmit={handleRequestSubmit} className="space-y-4 bg-gray-50 p-6 rounded-lg border border-gray-200">
                      <h3 className="font-semibold text-navy mb-4">Request Resource</h3>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Quantity Needed</label>
                        <input
                          type="number"
                          value={requestQuantity}
                          onChange={(e) => setRequestQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          min="1"
                          max={resource.quantity}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Maximum: {resource.quantity}</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Message (Optional)</label>
                        <textarea
                          value={requestMessage}
                          onChange={(e) => setRequestMessage(e.target.value)}
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="Tell the provider why you need this resource..."
                        />
                      </div>

                      <div className="flex space-x-3">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 bg-emerald-600 text-white font-semibold py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-400 flex items-center justify-center space-x-2"
                        >
                          {submitting && <Loader size={18} className="animate-spin" />}
                          <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowRequestForm(false)}
                          className="flex-1 border-2 border-gray-300 text-gray-700 font-semibold py-2 rounded-lg hover:bg-gray-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

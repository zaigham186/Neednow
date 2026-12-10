'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, ResourceOffer, HelpRequest } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { AlertCircle, Loader, CheckCircle, XCircle } from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [offers, setOffers] = useState<ResourceOffer[]>([]);
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'offers' | 'requests'>('offers');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const realtimeSubscribed = useRef(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const { data: offersData, error: offersError } = await supabase
          .from('resource_offers')
          .select('*')
          .eq('provider_id', user.id)
          .order('created_at', { ascending: false });

        if (offersError) throw offersError;
        setOffers(offersData || []);

        const { data: requestsData, error: requestsError } = await supabase
          .from('help_requests')
          .select('*, offer:resource_offers(*)')
          .eq('provider_id', user.id)
          .order('created_at', { ascending: false });

        if (requestsError) throw requestsError;
        setRequests(requestsData || []);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load dashboard data';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Set up realtime subscription for incoming requests
    if (!realtimeSubscribed.current) {
      const channel = supabase
        .channel(`help_requests:provider_id=eq.${user.id}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'help_requests',
            filter: `provider_id=eq.${user.id}`,
          },
          async (payload) => {
            const newRequest = payload.new as HelpRequest;
            setRequests((prev) => [newRequest, ...prev]);
            setNotification({
              message: 'New help request received!',
              type: 'success',
            });
            setTimeout(() => setNotification(null), 5000);
          }
        )
        .subscribe();

      return () => {
        channel.unsubscribe();
        realtimeSubscribed.current = false;
      };
    }
  }, [user, authLoading, router]);

  const handleRequestStatusChange = async (requestId: string, newStatus: 'accepted' | 'rejected' | 'completed') => {
    try {
      const { error: updateError } = await supabase
        .from('help_requests')
        .update({ status: newStatus })
        .eq('id', requestId);

      if (updateError) throw updateError;

      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: newStatus } : r))
      );

      setNotification({
        message: `Request marked as ${newStatus}`,
        type: 'success',
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update request';
      setNotification({ message, type: 'error' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-navy mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-emerald-600 text-white font-semibold py-3 rounded-lg hover:bg-emerald-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Notification */}
        {notification && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center space-x-3 ${
              notification.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="text-green-600" size={20} />
            ) : (
              <XCircle className="text-red-600" size={20} />
            )}
            <p className={notification.type === 'success' ? 'text-green-700' : 'text-red-700'}>
              {notification.message}
            </p>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-navy mb-2">Provider Dashboard</h1>
          <p className="text-gray-600">Manage your resource offers and help requests.</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('offers')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'offers'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            My Resources ({offers.length})
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'requests'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Requests ({requests.length})
          </button>
        </div>

        {/* Offers Tab */}
        {activeTab === 'offers' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">Your Resources</h2>
              <button
                onClick={() => router.push('/publish')}
                className="bg-emerald-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-emerald-700"
              >
                + Publish Resource
              </button>
            </div>

            {offers.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-600 mb-4">You haven't published any resources yet.</p>
                <button
                  onClick={() => router.push('/publish')}
                  className="bg-emerald-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-emerald-700"
                >
                  Publish Your First Resource
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {offers.map((offer) => (
                  <div key={offer.id} className="bg-white rounded-lg shadow p-6 border-l-4 border-emerald-600">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-navy">{offer.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="inline-block bg-gray-100 px-3 py-1 rounded-full mr-2">
                            {offer.category}
                          </span>
                          <span className="inline-block">{offer.location_name}</span>
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          offer.status === 'available'
                            ? 'bg-green-100 text-green-700'
                            : offer.status === 'partially_fulfilled'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {offer.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-gray-700 mb-4">{offer.description}</p>

                    <div className="grid grid-cols-3 gap-4 py-4 border-t border-b border-gray-200">
                      <div>
                        <p className="text-sm text-gray-600">Available Quantity</p>
                        <p className="text-2xl font-bold text-navy">{offer.quantity}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Contact</p>
                        <p className="text-sm text-navy">{offer.contact_phone || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Published</p>
                        <p className="text-sm text-navy">
                          {new Date(offer.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex space-x-3">
                      <button
                        onClick={() => router.push(`/resources/${offer.id}`)}
                        className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div>
            <h2 className="text-2xl font-bold text-navy mb-6">Incoming Requests</h2>

            {requests.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <p className="text-gray-600">No requests yet. When someone requests your resources, they'll appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div key={request.id} className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-navy">
                          {request.offer?.title || 'Resource'}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Requested: <span className="font-semibold">{request.quantity_requested} units</span>
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          request.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : request.status === 'accepted'
                            ? 'bg-green-100 text-green-700'
                            : request.status === 'rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {request.status}
                      </span>
                    </div>

                    {request.message && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-sm text-gray-600 font-medium mb-1">Requester Message:</p>
                        <p className="text-sm text-gray-700">{request.message}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-gray-200">
                      <div>
                        <p className="text-sm text-gray-600">Category</p>
                        <p className="text-sm font-medium text-navy">{request.offer?.category || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Location</p>
                        <p className="text-sm font-medium text-navy">{request.offer?.location_name || 'N/A'}</p>
                      </div>
                    </div>

                    {request.status === 'pending' && (
                      <div className="mt-4 flex space-x-3">
                        <button
                          onClick={() => handleRequestStatusChange(request.id, 'accepted')}
                          className="flex-1 bg-green-600 text-white font-semibold py-2 rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRequestStatusChange(request.id, 'rejected')}
                          className="flex-1 bg-red-600 text-white font-semibold py-2 rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {request.status === 'accepted' && (
                      <div className="mt-4">
                        <button
                          onClick={() => handleRequestStatusChange(request.id, 'completed')}
                          className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Mark as Completed
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

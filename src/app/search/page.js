'use client';

import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useGlobal } from '../../context/GlobalContext';
import SearchResults from '../../components/SearchResults';
import { fetchListings, fetchProjects } from '../../services/crmService';
import SkeletonLoader from '../../components/SkeletonLoader';

function SearchContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const q = searchParams.get('q') || '';
    const intentParam = searchParams.get('intent') || '';
    const { wishlist, handleToggleWishlist, handleAddToPropertyComparison } = useGlobal();
    const [properties, setProperties] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [filteredProperties, setFilteredProperties] = React.useState([]);
    const [intentFilter, setIntentFilter] = React.useState(intentParam || 'All');
    const [verifiedRentOnly, setVerifiedRentOnly] = React.useState(false);

    React.useEffect(() => {
        if (intentParam) setIntentFilter(intentParam);
    }, [intentParam]);

    React.useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const isRental = /^(rent|lease)$/i.test(intentFilter);
                const [listingsData, projectsData] = await Promise.all([
                    fetchListings(isRental ? { intent: intentFilter } : {}),
                    isRental ? Promise.resolve([]) : fetchProjects()
                ]);
                
                // Tag projects so SearchResults can handle them if needed, or just combine
                const combined = [
                    ...listingsData,
                    ...projectsData.map(proj => ({
                        ...proj,
                        isProject: true,
                        title: proj.name, // Mapping for search consistency
                        image: proj.images?.[0] || proj.image,
                        // For projects, we display the starting price in the search result
                        price: proj.unitSizes?.[0]?.price || 'Contact for Price',
                        type: 'Project', // Keep it simple for search filter
                    }))
                ];
                
                setProperties(combined);
            } catch (error) {
                console.error('Error loading search results:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [intentFilter]);

    React.useEffect(() => {
        const lowerTerm = q.toLowerCase();
        let list = properties;
        if (/^(rent|lease)$/i.test(intentFilter)) {
            list = list.filter((p) => p.isRental || /^(rent|lease)$/i.test(String(p.intent || '')));
        } else if (intentFilter === 'Sell') {
            list = list.filter((p) => !p.isRental);
        }
        if (verifiedRentOnly) {
            list = list.filter((p) => p.rentalTrust?.hasActiveMandate || p.rentalTrust?.physicalInspectionPassed);
        }
        const filtered = q
            ? list.filter(p =>
                (p.title || '').toString().toLowerCase().includes(lowerTerm) ||
                (typeof p.location === 'object' ? p.location.city.toLowerCase().includes(lowerTerm) : (p.location || '').toString().toLowerCase().includes(lowerTerm)) ||
                (p.type || '').toString().toLowerCase().includes(lowerTerm) ||
                (p.locationSearch || '').toString().toLowerCase().includes(lowerTerm)
            )
            : list;
        setFilteredProperties(filtered);
    }, [q, properties, intentFilter, verifiedRentOnly]);

    const handleSelectProperty = (id) => {
        router.push(`/property/${id}`);
    };

    const propertiesWithHandlers = filteredProperties.map(p => ({
        ...p,
        onCompare: handleAddToPropertyComparison,
        onWishlist: handleToggleWishlist,
        isWishlisted: wishlist.some(w => w.id === p.id)
    }));

    if (loading) {
        return (
            <div className="container" style={{ marginTop: '120px' }}>
                <SkeletonLoader type="card" count={4} />
            </div>
        );
    }

    return (
        <div>
            <div className="container" style={{ paddingTop: '110px', paddingBottom: '12px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {[
                        ['All', 'All Properties'],
                        ['Rent', 'Verified Rentals'],
                        ['Sell', 'Buy / Resale']
                    ].map(([val, lbl]) => (
                        <button
                            key={val}
                            type="button"
                            onClick={() => setIntentFilter(val)}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '999px',
                                border: intentFilter === val ? '1px solid #0f172a' : '1px solid #cbd5e1',
                                backgroundColor: intentFilter === val ? '#0f172a' : '#fff',
                                color: intentFilter === val ? '#fff' : '#334155',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                cursor: 'pointer'
                            }}
                        >
                            {lbl}
                        </button>
                    ))}
                </div>
                {/^(rent|lease)$/i.test(intentFilter) && (
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 700, color: '#047857', cursor: 'pointer' }}>
                        <input type="checkbox" checked={verifiedRentOnly} onChange={(e) => setVerifiedRentOnly(e.target.checked)} />
                        Inspected & Mandate Verified Only
                    </label>
                )}
            </div>
            <SearchResults
                properties={propertiesWithHandlers}
                searchTerm={q}
                intent={intentFilter}
                onPropertySelect={handleSelectProperty}
            />
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SearchContent />
        </Suspense>
    )
}

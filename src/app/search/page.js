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
    const q = (searchParams.get('q') || '').trim();
    const cityFilter = (searchParams.get('city') || '').trim();
    const categoryFilter = (searchParams.get('category') || '').trim();
    const { wishlist, handleToggleWishlist, handleAddToPropertyComparison } = useGlobal();
    const [properties, setProperties] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [filteredProperties, setFilteredProperties] = React.useState([]);

    React.useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [listingsData, projectsData] = await Promise.all([
                    fetchListings({ limit: 500 }),
                    fetchProjects(),
                ]);

                const combined = [
                    ...(Array.isArray(listingsData) ? listingsData : []),
                    ...(Array.isArray(projectsData) ? projectsData : []).map((proj) => ({
                        ...proj,
                        isProject: true,
                        title: proj.name,
                        image: proj.images?.[0] || proj.image,
                        price: proj.unitSizes?.[0]?.price || 'Contact for Price',
                        type: 'Project',
                        category: proj.category || 'Project',
                    })),
                ];

                setProperties(combined);
            } catch (error) {
                console.error('Error loading search results:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    React.useEffect(() => {
        const lowerTerm = q.toLowerCase();
        const lowerCity = cityFilter.toLowerCase();
        const lowerCategory = categoryFilter.toLowerCase();

        const filtered = properties.filter((p) => {
            const locText =
                typeof p.location === 'object'
                    ? [p.location?.city, p.location?.locality, p.location?.address].filter(Boolean).join(' ')
                    : String(p.location || '');
            const cityText =
                typeof p.location === 'object'
                    ? String(p.location?.city || '')
                    : String(p.address?.city || p.location || '');

            if (lowerCity && !cityText.toLowerCase().includes(lowerCity) && !locText.toLowerCase().includes(lowerCity)) {
                return false;
            }
            if (lowerCategory) {
                const catBlob = [p.category, p.subCategory, p.type, p.title].filter(Boolean).join(' ').toLowerCase();
                if (!catBlob.includes(lowerCategory)) return false;
            }
            if (lowerTerm) {
                const searchBlob = [p.title, locText, p.type, p.category, p.subCategory, p.locationSearch, p.unitNo]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                return searchBlob.includes(lowerTerm);
            }
            return true;
        });

        setFilteredProperties(filtered);
    }, [q, cityFilter, categoryFilter, properties]);

    const handleSelectProperty = (idOrItem) => {
        const target =
            typeof idOrItem === 'object' && idOrItem !== null
                ? idOrItem
                : properties.find((p) => p.id === idOrItem || p.slug === idOrItem);
        const slugOrId = target?.slug || target?.id || idOrItem;
        if (!slugOrId) return;
        const routePrefix = target?.isProject ? '/project' : '/property';
        router.push(`${routePrefix}/${encodeURIComponent(slugOrId)}`);
    };

    const propertiesWithHandlers = filteredProperties.map((p) => ({
        ...p,
        onCompare: handleAddToPropertyComparison,
        onWishlist: handleToggleWishlist,
        isWishlisted: wishlist.some((w) => w.id === p.id),
    }));

    if (loading) {
        return (
            <div className="container" style={{ marginTop: '120px' }}>
                <SkeletonLoader type="card" count={4} />
            </div>
        );
    }

    const searchHeading = [q, categoryFilter, cityFilter].filter(Boolean).join(' • ') || 'All Verified Markets';

    return (
        <SearchResults
            properties={propertiesWithHandlers}
            searchTerm={searchHeading}
            onPropertySelect={handleSelectProperty}
        />
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<div className="container" style={{ marginTop: '120px' }}>Loading search results...</div>}>
            <SearchContent />
        </Suspense>
    );
}

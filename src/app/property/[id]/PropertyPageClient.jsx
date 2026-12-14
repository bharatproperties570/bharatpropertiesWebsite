'use client';

import { useGlobal } from '../../../context/GlobalContext';
import PropertyDetailPage from '../../../components/property-detail/PropertyDetailPage';

export default function PropertyPageClient({
    initialProperty,
    breadcrumbs = [],
    unavailable = false,
    cityPath = '',
    cityName = '',
    moreCityListings = [],
}) {
    const { setShowConsultationModal, handleAddToPropertyComparison } = useGlobal();

    return (
        <PropertyDetailPage
            propertyId={initialProperty.slug || initialProperty.id}
            initialProperty={initialProperty}
            breadcrumbs={breadcrumbs}
            unavailable={unavailable}
            cityPath={cityPath}
            cityName={cityName}
            moreCityListings={moreCityListings}
            onBookConsultation={() => setShowConsultationModal(true)}
            onAddToCompare={handleAddToPropertyComparison}
        />
    );
}

'use client';

import React from 'react';
import Header from './Header';
import { useGlobal } from '../context/GlobalContext';
import { useRouter } from 'next/navigation';
import { citySlug } from '../lib/seo';
import { isAllowedCity } from '../data/cityData';

export default function ConnectedHeader() {
    const {
        setShowPostProperty,
        setShowConsultationModal,
        selectedCity,
        setSelectedCity,
        groupedData,
        loading,
        loadHeaderCatalog,
    } = useGlobal();
    const router = useRouter();

    const handleSelectCity = (city) => {
        setSelectedCity(city);
        if (city && isAllowedCity(city)) {
            router.push(`/${citySlug(city)}`);
        } else if (city) {
            router.push(`/search?city=${encodeURIComponent(city)}`);
        }
    };

    const handleLogoClick = () => {
        setSelectedCity(null);
        router.push('/');
    };

    const handleAbout = () => router.push('/about');

    return (
        <Header
            onLogoClick={handleLogoClick}
            selectedCity={selectedCity}
            onSelectCity={handleSelectCity}
            onPostProperty={() => setShowPostProperty(true)}
            onBookConsultation={() => setShowConsultationModal(true)}
            onAboutClick={handleAbout}
            groupedData={groupedData}
            isLoading={loading}
            onEnsureCatalogLoaded={loadHeaderCatalog}
        />
    );
}

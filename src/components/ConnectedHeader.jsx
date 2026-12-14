'use client';
import React from 'react';
import Header from './Header'; // The original dumb component
import { useGlobal } from '../context/GlobalContext';
import { useRouter } from 'next/navigation';
import { citySlug } from '../lib/seo';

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
        if (city) {
            router.push(`/${citySlug(city)}`);
        }
    };

    const handleLogoClick = () => {
        setSelectedCity(null);
        router.push('/');
    }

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

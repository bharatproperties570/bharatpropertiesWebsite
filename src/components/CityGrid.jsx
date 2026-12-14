'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useGlobal } from '../context/GlobalContext';
import { CITY_DATA } from '../data/cityData';
import { citySlug } from '../lib/seo';
import { ArrowRight } from 'lucide-react';
import './CityTicker.css';

const CityCard = ({ city, onSelectCity }) => {
    const slug = city.slug || citySlug(city.name);
    const { setSelectedCity } = useGlobal();

    return (
        <Link
            href={`/${slug}`}
            className="city-card-ticker"
            style={{ textDecoration: 'none', color: 'inherit', position: 'relative' }}
            onClick={() => {
                setSelectedCity(city.name);
                if (onSelectCity) onSelectCity(city.name);
            }}
        >
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                <Image
                    src={city.image}
                    alt={`${city.name} real estate properties — Bharat Properties`}
                    fill
                    sizes="(max-width: 768px) 260px, 320px"
                    style={{ objectFit: 'cover' }}
                />
            </div>
            <div className="city-card-overlay">
                <h3>{city.name}</h3>
                <p>
                    {city.description} <ArrowRight size={16} aria-hidden="true" />
                </p>
            </div>
        </Link>
    );
};

const CityGrid = ({ onSelectCity }) => {
    const [isPaused, setIsPaused] = React.useState(false);
    const track = [...CITY_DATA, ...CITY_DATA];

    return (
        <section id="cities" style={{ padding: 'var(--spacing-lg) 0', backgroundColor: 'white', overflow: 'hidden' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <span
                        style={{
                            color: 'var(--color-accent)',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            textTransform: 'uppercase',
                            letterSpacing: '2px',
                        }}
                    >
                        Verified Service Markets
                    </span>
                    <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', marginTop: '0.5rem' }}>
                        Explore Our Active Cities
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem', maxWidth: '640px', marginInline: 'auto' }}>
                        Dedicated local market guides and live property listings across Kurukshetra, Mohali, Chandigarh, Panchkula, Zirakpur, Kharar, and New Chandigarh.
                    </p>
                </div>
            </div>

            <div
                className="ticker-container"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                <div className="ticker-row">
                    <div className={`ticker-track ${isPaused ? 'paused' : ''}`} style={{ '--speed': '55s' }}>
                        {track.map((city, idx) => (
                            <CityCard key={`${city.slug}-${idx}`} city={city} onSelectCity={onSelectCity} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CityGrid;

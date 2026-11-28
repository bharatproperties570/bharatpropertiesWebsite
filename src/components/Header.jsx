'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, Calendar } from 'lucide-react';
import logo from '../assets/logo.png';


const Header = ({ onLogoClick, selectedCity, onSelectCity, onPostProperty, onBookConsultation, onAboutClick, groupedData, isLoading }) => {
    const pathname = usePathname();
    const { projectsByCity = {}, listingsByCity = {} } = groupedData || {};
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const useLightHeader = isScrolled || (Boolean(pathname) && pathname !== '/');

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const headerStyles = {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        zIndex: 2000,
        transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        backgroundColor: useLightHeader ? 'rgba(255, 255, 255, 0.92)' : 'transparent',
        backdropFilter: useLightHeader ? 'blur(20px) saturate(180%)' : 'none',
        WebkitBackdropFilter: useLightHeader ? 'blur(20px) saturate(180%)' : 'none',
        borderBottom: useLightHeader ? '1px solid rgba(15, 23, 42, 0.08)' : 'none',
        boxShadow: useLightHeader ? 'var(--shadow-premium)' : 'none',
        padding: isScrolled ? '0.6rem 0' : '1.05rem 0',
        color: useLightHeader ? 'var(--color-primary)' : 'var(--color-bg-white)',
    };

    const navLinkStyles = {
        color: 'inherit',
        fontWeight: 500,
        fontSize: '0.95rem',
        transition: 'color 0.2s',
    };

    return (
        <header style={headerStyles}>
            <style>{`
                .dropdown:hover .dropdown-content { display: flex !important; transform: translateY(0); opacity: 1; pointer-events: auto; }
                .submenu-trigger:hover .submenu-content { display: flex !important; transform: translateX(0); opacity: 1; pointer-events: auto; }
                .dropdown-item { transition: all 0.3s ease; }
                .dropdown-item:hover { background-color: #f1f5f9; color: var(--color-primary) !important; padding-left: 1.5rem; }
                .nav-link { position: relative; }
                .nav-link::after { 
                    content: ''; 
                    position: absolute; 
                    bottom: -4px; 
                    left: 0; 
                    width: 0; 
                    height: 2px; 
                    background: currentColor; 
                    transition: width 0.3s ease; 
                }
                .nav-link:hover::after { width: 100%; }
            `}</style>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {/* Logo */}
                <Link
                    href="/"
                    onClick={(e) => {
                        if (onLogoClick) {
                            e.preventDefault();
                            onLogoClick();
                        }
                    }}
                    aria-label="Bharat Properties Home"
                    style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>
                    <Image src={logo} alt="Bharat Properties Logo" height={70} width={200} style={{ width: 'auto', height: '70px' }} priority />
                    <span>Bharat Properties</span>
                </Link>

                {/* Desktop Nav */}
                <nav style={{ display: 'none', gap: '2rem', alignItems: 'center' }} className="desktop-nav">

                    {selectedCity ? (
                        /* PROJECTS DROPDOWN (Shown when a city is selected) - Context Aware */
                        <div className="dropdown" style={{ position: 'relative' }}>
                            <button style={{ ...navLinkStyles, background: 'none', border: 'none', cursor: 'pointer' }}>
                                Projects in {selectedCity}
                            </button>
                            <div className="dropdown-content" style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                backgroundColor: 'white',
                                minWidth: '240px',
                                boxShadow: 'var(--shadow-lg)',
                                borderRadius: 'var(--radius-md)',
                                padding: '0.5rem',
                                display: 'none',
                                flexDirection: 'column',
                                gap: '0.5rem',
                                color: 'var(--color-text-main)'
                            }}>
                                {projectsByCity[selectedCity]?.map(project => (
                                    <a key={project.id} href={`/project/${project.id}`} style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'inherit', transition: 'background 0.2s', fontSize: '0.9rem' }} className="dropdown-item">
                                        {project.name}
                                    </a>
                                )) || <div style={{ padding: '0.5rem' }}>{isLoading ? 'Loading...' : 'No projects listed'}</div>}
                            </div>
                        </div>
                    ) : (
                        /* MAIN PROJECTS DROPDOWN (Shown on Home) - Nested */
                        <div className="dropdown" style={{ position: 'relative' }}>
                            <button style={{ ...navLinkStyles, background: 'none', border: 'none', cursor: 'pointer' }}>
                                Projects
                            </button>
                            <div className="dropdown-content" style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                backgroundColor: 'white',
                                minWidth: '260px',
                                boxShadow: 'var(--shadow-lg)',
                                borderRadius: 'var(--radius-md)',
                                padding: '0.5rem',
                                display: 'none',
                                flexDirection: 'column',
                                color: 'var(--color-text-main)'
                            }}>
                                {Object.keys(projectsByCity).length > 0 ? Object.keys(projectsByCity).map(city => (
                                    <div key={city} className="submenu-trigger" style={{ position: 'relative' }}>
                                        <a
                                            href={`/${encodeURIComponent(city.toLowerCase().replace(/\s+/g, '-'))}`}
                                            style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'inherit', transition: 'background 0.2s', fontSize: '0.9rem', cursor: 'pointer' }}
                                            className="dropdown-item"
                                            onClick={(e) => {
                                                if (onSelectCity) {
                                                    e.preventDefault();
                                                    onSelectCity(city);
                                                }
                                            }}
                                        >
                                            Projects in {city}
                                            <span style={{ fontSize: '0.8em', opacity: 0.5 }}>▶</span>
                                        </a>

                                        {/* Nested Submenu */}
                                        <div className="submenu-content" style={{
                                            position: 'absolute',
                                            left: '95%',
                                            top: 0,
                                            backgroundColor: 'white',
                                            minWidth: '220px',
                                            boxShadow: 'var(--shadow-lg)',
                                            borderRadius: 'var(--radius-md)',
                                            padding: '0.5rem',
                                            display: 'none',
                                            flexDirection: 'column',
                                            zIndex: 1001
                                        }}>
                                            {projectsByCity[city].map(project => (
                                                <a key={project.id} href={`/project/${project.id}`} style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'inherit', transition: 'background 0.2s', fontSize: '0.9rem' }} className="dropdown-item">
                                                    {project.name}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )) : <div style={{ padding: '1rem', textAlign: 'center' }}>{isLoading ? 'Loading projects...' : 'No projects found'}</div>}
                            </div>
                        </div>
                    )}

                    {/* PROPERTIES DROPDOWN */}
                    {selectedCity ? (
                        <div className="dropdown" style={{ position: 'relative' }}>
                            <button style={{ ...navLinkStyles, background: 'none', border: 'none', cursor: 'pointer' }}>
                                Properties in {selectedCity}
                            </button>
                            <div className="dropdown-content" style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                backgroundColor: 'white',
                                minWidth: '240px',
                                boxShadow: 'var(--shadow-lg)',
                                borderRadius: 'var(--radius-md)',
                                padding: '0.5rem',
                                display: 'none',
                                flexDirection: 'column',
                                gap: '0.5rem',
                                color: 'var(--color-text-main)'
                            }}>
                                {listingsByCity[selectedCity]?.map(prop => (
                                    <a key={prop.id} href={`/property/${prop.id}`} style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'inherit', transition: 'background 0.2s', fontSize: '0.9rem' }} className="dropdown-item">
                                        {prop.title}
                                    </a>
                                )) || <div style={{ padding: '0.5rem' }}>{isLoading ? 'Loading...' : 'No properties listed'}</div>}
                            </div>
                        </div>
                    ) : (
                        <div className="dropdown" style={{ position: 'relative' }}>
                            <button style={{ ...navLinkStyles, background: 'none', border: 'none', cursor: 'pointer' }}>
                                Properties
                            </button>
                            <div className="dropdown-content" style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                backgroundColor: 'white',
                                minWidth: '260px',
                                boxShadow: 'var(--shadow-lg)',
                                borderRadius: 'var(--radius-md)',
                                padding: '0.5rem',
                                display: 'none',
                                flexDirection: 'column',
                                color: 'var(--color-text-main)'
                            }}>
                                {Object.keys(listingsByCity).length > 0 ? Object.keys(listingsByCity).map(city => (
                                    <div key={city} className="submenu-trigger" style={{ position: 'relative' }}>
                                        <a
                                            href={`/${encodeURIComponent(city.toLowerCase().replace(/\s+/g, '-'))}`}
                                            onClick={(e) => { if (onSelectCity) { e.preventDefault(); onSelectCity(city); } }}
                                            style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'inherit', transition: 'background 0.2s', fontSize: '0.9rem', cursor: 'pointer' }}
                                            className="dropdown-item"
                                        >
                                            In {city}
                                            <span style={{ fontSize: '0.8em', opacity: 0.5 }}>▶</span>
                                        </a>

                                        <div className="submenu-content" style={{
                                            position: 'absolute',
                                            left: '95%',
                                            top: 0,
                                            backgroundColor: 'white',
                                            minWidth: '220px',
                                            boxShadow: 'var(--shadow-lg)',
                                            borderRadius: 'var(--radius-md)',
                                            padding: '0.5rem',
                                            display: 'none',
                                            flexDirection: 'column',
                                            zIndex: 1001
                                        }}>
                                            {listingsByCity[city].map(prop => (
                                                <a key={prop.id} href={`/property/${prop.id}`} style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: 'inherit', transition: 'background 0.2s', fontSize: '0.9rem' }} className="dropdown-item">
                                                    {prop.title}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )) : <div style={{ padding: '1rem', textAlign: 'center' }}>{isLoading ? 'Loading properties...' : 'No properties found'}</div>}
                            </div>
                        </div>
                    )}
                    <Link
                        href="/search?intent=Rent"
                        className="nav-link"
                        style={navLinkStyles}
                    >
                        Rentals
                    </Link>
                    <Link
                        href="/about"
                        style={navLinkStyles}
                        className="nav-link"
                        onClick={(e) => {
                            if (onAboutClick) {
                                e.preventDefault();
                                onAboutClick();
                            }
                        }}
                    >
                        About
                    </Link>
                    <Link
                        href="/blog"
                        className="nav-link"
                        style={navLinkStyles}
                    >
                        Blog
                    </Link>
                    <Link
                        href="/#contact"
                        className="nav-link"
                        style={navLinkStyles}
                    >
                        Contact
                    </Link>
                    <Link
                        href="/portal/login"
                        className="nav-link"
                        style={{
                            ...navLinkStyles,
                            padding: '0.45rem 0.95rem',
                            borderRadius: '50px',
                            border: useLightHeader ? '1px solid rgba(15, 23, 42, 0.2)' : '1px solid rgba(255, 255, 255, 0.45)',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            textDecoration: 'none'
                        }}
                    >
                        Owner / Tenant Portal
                    </Link>
                    <button
                        onClick={onBookConsultation}
                        className="btn-calendar"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: '#EEF2FF',
                            color: 'var(--color-primary)',
                            padding: '0.6rem 1.2rem',
                            borderRadius: '50px',
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            border: '2px solid #E0E7FF',
                            cursor: 'pointer',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.borderColor = 'var(--color-primary)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#EEF2FF';
                            e.currentTarget.style.borderColor = '#E0E7FF';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <Calendar size={18} />
                        Book Consultation
                    </button>

                    <button
                        onClick={onPostProperty}
                        className="btn-premium"
                        style={{
                            background: 'var(--grad-primary)',
                            color: 'white',
                            padding: '0.6rem 1.5rem',
                            borderRadius: '50px',
                            fontWeight: 700,
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            boxShadow: 'var(--shadow-premium)',
                            fontSize: '0.9rem'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                            e.currentTarget.style.boxShadow = '0 12px 20px -5px rgba(15, 23, 42, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0) scale(1)';
                            e.currentTarget.style.boxShadow = 'var(--shadow-premium)';
                        }}
                    >
                        🏘️ Post Property
                    </button>
                </nav>

                {/* Mobile Menu Toggle */}
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    style={{ display: 'block', color: 'inherit', background: 'none' }}
                    className="mobile-toggle"
                    aria-label={isMobileMenuOpen ? "Close Menu" : "Open Menu"}
                    aria-expanded={isMobileMenuOpen}
                >
                    {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Nav */}
            {isMobileMenuOpen && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    width: '100%',
                    backgroundColor: 'white',
                    padding: '1rem',
                    boxShadow: 'var(--shadow-lg)',
                    color: 'var(--color-text-main)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem'
                }}>
                    <Link href="/#featured" onClick={() => setIsMobileMenuOpen(false)}>Properties</Link>
                    <Link href="/search?intent=Rent" onClick={() => setIsMobileMenuOpen(false)}>Verified Rentals</Link>
                    <Link href="/portal/login" onClick={() => setIsMobileMenuOpen(false)} style={{ fontWeight: 700, color: '#1d4ed8' }}>Owner / Tenant Portal</Link>
                    <Link
                        href="/about"
                        onClick={(e) => {
                            if (onAboutClick) {
                                e.preventDefault();
                                setIsMobileMenuOpen(false);
                                onAboutClick();
                            }
                        }}
                    >
                        About
                    </Link>
                    <Link href="/blog" onClick={() => setIsMobileMenuOpen(false)}>Blog</Link>
                    <Link href="/#contact" onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>
                </div>
            )}

            <style>{`
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
          .dropdown:hover .dropdown-content { display: flex !important; }
          .dropdown-item:hover { background-color: var(--color-bg-light); color: var(--color-primary); }
        }
      `}</style>
        </header>
    );
};

export default Header;

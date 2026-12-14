import React from 'react';
import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';
import logo from '../assets/logo.png';
import ReraBadge from './ReraBadge';
import { BRANCHES, EMAIL, PHONE } from '../lib/seo';
import { CITY_DATA } from '../data/cityData';

const Footer = () => {
    return (
        <footer style={{ backgroundColor: 'var(--color-primary)', color: 'white', padding: '4rem 0 2rem' }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2.5rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <img src={logo.src || '/assets/logo.png'} alt="Bharat Properties Logo" style={{ height: '48px', width: 'auto' }} />
                        <span style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                            Bharat Properties
                        </span>
                    </div>
                    <p style={{ opacity: 0.78, fontSize: '0.9rem', lineHeight: 1.65 }}>
                        Real estate advisory for residential plots, family homes, and commercial spaces across Kurukshetra, Mohali, Chandigarh, Panchkula, Zirakpur, Kharar, and New Chandigarh.
                    </p>
                    <div style={{ display: 'flex', gap: '0.9rem', marginTop: '1.25rem' }}>
                        <a href="https://www.facebook.com/bharatproperties570" target="_blank" rel="noopener noreferrer" aria-label="Bharat Properties on Facebook">
                            <Facebook size={19} style={{ opacity: 0.85 }} />
                        </a>
                        <a href="https://www.instagram.com/bhaaratproperties" target="_blank" rel="noopener noreferrer" aria-label="Bharat Properties on Instagram">
                            <Instagram size={19} style={{ opacity: 0.85 }} />
                        </a>
                        <a href="https://www.linkedin.com/company/42752175/" target="_blank" rel="noopener noreferrer" aria-label="Bharat Properties on LinkedIn">
                            <Linkedin size={19} style={{ opacity: 0.85 }} />
                        </a>
                    </div>
                    <div style={{ marginTop: '1.25rem' }}>
                        <ReraBadge />
                    </div>
                </div>

                <div>
                    <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '1rem' }}>Quick Links</h4>
                    <ul style={{ listStyle: 'none', display: 'grid', gap: '0.65rem', opacity: 0.85, fontSize: '0.9rem', padding: 0 }}>
                        <li><Link href="/search">Browse Listings</Link></li>
                        <li><Link href="/#featured">Featured Properties</Link></li>
                        <li><Link href="/about">About Us</Link></li>
                        <li><Link href="/locations">Office Locations</Link></li>
                        <li><Link href="/maps">Sector Maps</Link></li>
                        <li><Link href="/blog">Buyer Guides</Link></li>
                        <li><Link href="/calculator">EMI Calculator</Link></li>
                        <li><Link href="/privacy">Privacy Policy</Link></li>
                        <li><Link href="/terms">Terms &amp; Conditions</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '1rem' }}>Markets Covered</h4>
                    <ul style={{ listStyle: 'none', display: 'grid', gap: '0.65rem', opacity: 0.85, fontSize: '0.9rem', padding: 0 }}>
                        {CITY_DATA.map((city) => (
                            <li key={city.slug}>
                                <Link href={`/${city.slug}`}>Properties in {city.name}</Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '1rem' }}>Our Offices</h4>
                    <div style={{ display: 'grid', gap: '1rem', fontSize: '0.88rem', opacity: 0.88 }}>
                        {BRANCHES.map((branch) => (
                            <div key={branch.id} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                                <MapPin size={16} style={{ color: '#fbbf24', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                                <div>
                                    <div style={{ fontWeight: 700, color: '#ffffff' }}>{branch.name}</div>
                                    <div>{branch.displayAddress}</div>
                                    <a href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`} style={{ color: '#fbbf24', fontWeight: 600 }}>
                                        {branch.phone}
                                    </a>
                                </div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                            <Mail size={16} style={{ color: '#fbbf24', flexShrink: 0 }} aria-hidden="true" />
                            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                            <Phone size={16} style={{ color: '#fbbf24', flexShrink: 0 }} aria-hidden="true" />
                            <a href={`tel:${PHONE.replace(/[^+\d]/g, '')}`}>Central Desk: {PHONE}</a>
                        </div>
                    </div>
                </div>
            </div>

            <div
                className="container"
                style={{
                    marginTop: '3rem',
                    paddingTop: '1.5rem',
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    textAlign: 'center',
                    opacity: 0.7,
                    fontSize: '0.84rem',
                }}
            >
                <p style={{ margin: 0 }}>
                    &copy; 2026 Bharat Properties. All rights reserved. Information displayed on this website is for buyer guidance; please verify official RERA and revenue title records independently.
                </p>
            </div>
        </footer>
    );
};

export default Footer;

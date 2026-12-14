import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Building2, CheckCircle, MapPin, ShieldCheck, Target, Users } from 'lucide-react';
import ReraBadge from './ReraBadge';
import Breadcrumbs from './Breadcrumbs';
import { BRANCHES } from '../lib/seo';
import { CITY_DATA } from '../data/cityData';

export default function AboutPage({ onBookConsultation, onTalkToExpert, breadcrumbs = [] }) {
    return (
        <div className="about-page" style={{ backgroundColor: '#ffffff', color: 'var(--color-text-main)' }}>
            {/* Hero Section */}
            <section
                style={{
                    background: 'var(--grad-primary)',
                    color: '#ffffff',
                    padding: '6.5rem 0 4.5rem',
                }}
            >
                <div className="container">
                    <Breadcrumbs items={breadcrumbs} tone="dark" />
                    <div style={{ maxWidth: '780px', marginTop: '0.5rem' }}>
                        <span
                            style={{
                                display: 'inline-block',
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.12em',
                                color: '#fbbf24',
                                marginBottom: '0.9rem',
                            }}
                        >
                            About Bharat Properties
                        </span>
                        <h1
                            style={{
                                fontSize: 'clamp(2.1rem, 4.2vw, 3.25rem)',
                                fontWeight: 800,
                                marginBottom: '1.25rem',
                                color: '#ffffff',
                                lineHeight: 1.15,
                            }}
                        >
                            Documentation-First Real Estate Advisory Across Haryana, Punjab &amp; Chandigarh
                        </h1>
                        <p style={{ fontSize: '1.1rem', color: '#e2e8f0', lineHeight: 1.75, marginBottom: '1.75rem' }}>
                            From residential plots and family homes to commercial SCOs and industrial parcels, Bharat Properties connects buyers and property owners across Kurukshetra and the Chandigarh Tricity region with on-ground market knowledge and transparent due-diligence guidance.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
                            <button
                                type="button"
                                onClick={onBookConsultation}
                                style={{
                                    padding: '0.85rem 1.75rem',
                                    borderRadius: '10px',
                                    background: '#fbbf24',
                                    color: '#0f172a',
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                }}
                            >
                                Schedule Consultation
                            </button>
                            <button
                                type="button"
                                onClick={onTalkToExpert}
                                style={{
                                    padding: '0.85rem 1.75rem',
                                    borderRadius: '10px',
                                    background: 'rgba(255,255,255,0.1)',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    color: '#ffffff',
                                    fontWeight: 600,
                                    fontSize: '0.95rem',
                                }}
                            >
                                Talk to an Advisor
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Primary Markets & Core Story */}
            <section style={{ padding: '4.5rem 0', backgroundColor: '#f8fafc' }}>
                <div
                    className="container"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '3rem',
                        alignItems: 'center',
                    }}
                >
                    <div
                        style={{
                            position: 'relative',
                            height: '380px',
                            borderRadius: '20px',
                            overflow: 'hidden',
                            boxShadow: 'var(--shadow-lg)',
                        }}
                    >
                        <Image
                            src="/images/kurukshetra_drone.png"
                            alt="Kurukshetra real estate and urban skyline — Bharat Properties"
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            style={{ objectFit: 'cover' }}
                        />
                    </div>

                    <div>
                        <span style={{ color: 'var(--color-accent)', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                            Regional Coverage
                        </span>
                        <h2 style={{ fontSize: '2rem', marginTop: '0.4rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>
                            Grounded Local Presence, Active Service Areas
                        </h2>
                        <p style={{ color: 'var(--color-secondary)', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                            Operating from our Headquarters in Sector 3 Market, Kurukshetra, and our regional branch on PR 7 Airport Road, Sector 82 Industrial Area, Mohali, our team guides end-users and commercial buyers across seven core North Indian real estate hubs.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            {CITY_DATA.map((c) => (
                                <Link
                                    key={c.slug}
                                    href={`/${c.slug}`}
                                    style={{
                                        padding: '0.4rem 0.9rem',
                                        borderRadius: '9999px',
                                        background: '#ffffff',
                                        border: '1px solid #cbd5e1',
                                        fontSize: '0.88rem',
                                        fontWeight: 600,
                                        color: 'var(--color-primary)',
                                    }}
                                >
                                    {c.name}
                                </Link>
                            ))}
                        </div>
                        <ReraBadge />
                    </div>
                </div>
            </section>

            {/* How We Work */}
            <section style={{ padding: '4.5rem 0', backgroundColor: '#ffffff' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 3rem' }}>
                        <h2 style={{ fontSize: '2rem', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>
                            How Bharat Properties Supports Every Transaction
                        </h2>
                        <p style={{ color: 'var(--color-text-muted)' }}>
                            Every property decision involves legal title, municipal planning norms, and practical location trade-offs. We focus on clear steps rather than sales pressure.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                        {[
                            {
                                icon: ShieldCheck,
                                title: 'Pre-Transaction Record Checks',
                                body: 'We help buyers review ownership deeds, HSVP/GMADA re-allotment records, and publicly visible RERA status before executing agreements.',
                            },
                            {
                                icon: Building2,
                                title: 'Residential, Commercial & Land',
                                body: 'Advisory coverage across sectoral plots, builder floors, gated flats, commercial SCOs/booths, and verified agricultural/periphery parcels.',
                            },
                            {
                                icon: Target,
                                title: 'On-Ground Site Inspections',
                                body: 'Guided site visits across Kurukshetra and Greater Mohali–Chandigarh so buyers evaluate road widths, neighbourhood context, and actual construction.',
                            },
                            {
                                icon: Users,
                                title: 'Direct Branch Accountability',
                                body: 'Reach our teams directly at physical offices in Kurukshetra (+91-9991333570) and Mohali (+91-9991000570) with consistent documentation support.',
                            },
                        ].map((card) => {
                            const Icon = card.icon;
                            return (
                                <div
                                    key={card.title}
                                    style={{
                                        padding: '1.75rem',
                                        borderRadius: '16px',
                                        background: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                    }}
                                >
                                    <Icon size={24} style={{ color: 'var(--color-accent)', marginBottom: '0.85rem' }} aria-hidden="true" />
                                    <h3 style={{ fontSize: '1.15rem', marginBottom: '0.6rem', color: 'var(--color-primary)' }}>{card.title}</h3>
                                    <p style={{ fontSize: '0.93rem', color: '#475569', lineHeight: 1.65, margin: 0 }}>{card.body}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Verified Offices */}
            <section style={{ padding: '4rem 0', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                <div className="container">
                    <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', color: 'var(--color-primary)', textAlign: 'center' }}>
                        Visit Our Verified Offices
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem' }}>
                        {BRANCHES.map((branch) => (
                            <div
                                key={branch.id}
                                style={{
                                    padding: '1.75rem',
                                    borderRadius: '16px',
                                    background: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)', fontWeight: 700, marginBottom: '0.5rem' }}>
                                    <MapPin size={18} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
                                    <span>{branch.name}</span>
                                </div>
                                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '0.5rem' }}>{branch.displayAddress}</p>
                                <p style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '1rem' }}>
                                    Phone: <a href={`tel:${branch.phone.replace(/[^+\d]/g, '')}`}>{branch.phone}</a>
                                </p>
                                <a
                                    href={branch.mapUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ fontWeight: 600, color: 'var(--color-accent)', fontSize: '0.9rem' }}
                                >
                                    Get Google Maps Directions →
                                </a>
                            </div>
                        ))}
                    </div>
                    <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                        <CheckCircle size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} aria-hidden="true" />
                        Buyers are always advised to independently verify RERA registrations and official revenue/authority title records prior to closing any transaction.
                    </p>
                </div>
            </section>
        </div>
    );
}

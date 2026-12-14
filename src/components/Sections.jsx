'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Shield, Compass, FileCheck2, Phone, Mail, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import { countryCodes } from '../data/countryCodes';
import { submitLead } from '../services/crmService';
import { BRANCHES, EMAIL } from '../lib/seo';

export const AboutSection = () => {
    return (
        <section id="about" style={{ padding: 'var(--spacing-lg) 0' }}>
            <div className="container">
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '3.5rem',
                        alignItems: 'center',
                    }}
                >
                    <div>
                        <span
                            style={{
                                color: 'var(--color-accent)',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                fontSize: '0.85rem',
                            }}
                        >
                            Why Choose Bharat Properties
                        </span>
                        <h2 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)', margin: '0.75rem 0 1.25rem' }}>
                            Transparent Property Guidance Rooted in Local Documentation
                        </h2>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', lineHeight: 1.75 }}>
                            From planned HSVP sectors in Kurukshetra and Panchkula to GMADA developments on Mohali Airport Road and New Chandigarh, we help residential and commercial buyers evaluate actual records, site realities, and ownership pathways clearly.
                        </p>

                        <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2rem' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div
                                    style={{
                                        padding: '0.75rem',
                                        background: 'rgba(194, 65, 12, 0.1)',
                                        borderRadius: 'var(--radius-md)',
                                        color: 'var(--color-accent)',
                                    }}
                                >
                                    <Shield size={22} aria-hidden="true" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>Record-First Diligence</h3>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', margin: 0 }}>
                                        Support with checking allotment letters, Jamabandi/mutation status, and public RERA project details before booking.
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div
                                    style={{
                                        padding: '0.75rem',
                                        background: 'rgba(15, 23, 42, 0.08)',
                                        borderRadius: 'var(--radius-md)',
                                        color: 'var(--color-primary)',
                                    }}
                                >
                                    <Compass size={22} aria-hidden="true" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>Two Physical Branch Offices</h3>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', margin: 0 }}>
                                        Meet our teams at Sector 3 Market (Kurukshetra) or PR 7 Airport Road, Sector 82 (Mohali).
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div
                                    style={{
                                        padding: '0.75rem',
                                        background: 'rgba(5, 150, 105, 0.1)',
                                        borderRadius: 'var(--radius-md)',
                                        color: 'var(--color-emerald)',
                                    }}
                                >
                                    <FileCheck2 size={22} aria-hidden="true" />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>Residential, Commercial &amp; Land</h3>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', margin: 0 }}>
                                        Guided inventory search across Kurukshetra, Mohali, Chandigarh, Panchkula, Zirakpur, Kharar, and New Chandigarh.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/about"
                            style={{
                                display: 'inline-block',
                                padding: '0.85rem 1.75rem',
                                borderRadius: 'var(--radius-sm)',
                                background: 'var(--color-primary)',
                                color: '#ffffff',
                                fontWeight: 600,
                                fontSize: '0.95rem',
                            }}
                        >
                            Learn More About Bharat Properties
                        </Link>
                    </div>

                    <div
                        style={{
                            padding: '2.5rem',
                            borderRadius: '20px',
                            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                            color: '#ffffff',
                            boxShadow: 'var(--shadow-xl)',
                        }}
                    >
                        <span style={{ color: '#fbbf24', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Direct Office Channels
                        </span>
                        <h3 style={{ fontSize: '1.5rem', color: '#ffffff', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
                            How We Serve Buyers &amp; Sellers
                        </h3>
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            {BRANCHES.map((b) => (
                                <div
                                    key={b.id}
                                    style={{
                                        padding: '1.15rem',
                                        borderRadius: '12px',
                                        background: 'rgba(255,255,255,0.06)',
                                        border: '1px solid rgba(255,255,255,0.14)',
                                    }}
                                >
                                    <div style={{ fontWeight: 700, color: '#fbbf24', marginBottom: '0.25rem' }}>{b.name}</div>
                                    <div style={{ fontSize: '0.88rem', color: '#e2e8f0', marginBottom: '0.35rem' }}>{b.displayAddress}</div>
                                    <div style={{ fontSize: '0.88rem', color: '#ffffff', fontWeight: 600 }}>{b.phone}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export const ContactSection = () => {
    const [name, setName] = useState('');
    const [countryCode, setCountryCode] = useState('+91');
    const [mobile, setMobile] = useState('');
    const [email, setEmail] = useState('');
    const [city, setCity] = useState('Kurukshetra');
    const [message, setMessage] = useState('');
    const [honeypot, setHoneypot] = useState('');
    const [status, setStatus] = useState({ type: 'idle', text: '' });
    const renderedAt = useRef(Date.now());

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (honeypot) return;

        if (!name.trim() || name.trim().length < 2) {
            setStatus({ type: 'error', text: 'Please enter your full name.' });
            return;
        }
        const digits = mobile.replace(/\D/g, '');
        if (digits.length < 7) {
            setStatus({ type: 'error', text: 'Please enter a valid phone number.' });
            return;
        }

        setStatus({ type: 'submitting', text: 'Submitting enquiry...' });
        try {
            await submitLead({
                name: name.trim(),
                countryCode,
                mobile: mobile.trim(),
                email: email.trim(),
                city,
                activityType: 'General',
                reason: 'Website Contact Form',
                remarks: message.trim() || `Enquiry from website footer contact form (${city})`,
                _gotcha: honeypot,
                _renderedAt: renderedAt.current,
            });
            setStatus({
                type: 'success',
                text: 'Thank you. Our Kurukshetra/Mohali advisory team has received your enquiry and will reach out shortly.',
            });
            setName('');
            setMobile('');
            setEmail('');
            setMessage('');
        } catch (err) {
            setStatus({
                type: 'error',
                text: err?.response?.data?.message || 'Unable to submit online right now. Please call +91-9991333570 directly.',
            });
        }
    };

    return (
        <section id="contact" style={{ padding: 'var(--spacing-lg) 0', backgroundColor: 'var(--color-bg-light)' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <span style={{ color: 'var(--color-accent)', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Get In Touch
                    </span>
                    <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.5rem)', marginTop: '0.4rem' }}>
                        Schedule a Site Visit or Request Details
                    </h2>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '3rem',
                        background: 'white',
                        padding: 'clamp(1.5rem, 4vw, 3rem)',
                        borderRadius: 'var(--radius-lg)',
                        boxShadow: 'var(--shadow-lg)',
                    }}
                >
                    <div>
                        <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Contact Information</h3>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.75rem', fontSize: '0.95rem' }}>
                            Speak directly with our Kurukshetra headquarters or Mohali Airport Road branch advisors.
                        </p>

                        <div style={{ display: 'grid', gap: '1.35rem' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                                <Phone size={20} color="var(--color-accent)" aria-hidden="true" style={{ marginTop: '3px', flexShrink: 0 }} />
                                <div>
                                    <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>Phone Helplines</div>
                                    <div style={{ fontSize: '0.92rem' }}>
                                        Kurukshetra: <a href="tel:+919991333570" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>+91-9991333570</a>
                                    </div>
                                    <div style={{ fontSize: '0.92rem' }}>
                                        Mohali: <a href="tel:+919991000570" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>+91-9991000570</a>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                                <Mail size={20} color="var(--color-accent)" aria-hidden="true" style={{ marginTop: '3px', flexShrink: 0 }} />
                                <div>
                                    <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>Email</div>
                                    <a href={`mailto:${EMAIL}`} style={{ color: 'var(--color-secondary)' }}>
                                        {EMAIL}
                                    </a>
                                </div>
                            </div>

                            {BRANCHES.map((branch) => (
                                <div key={branch.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                                    <MapPin size={20} color="var(--color-accent)" aria-hidden="true" style={{ marginTop: '3px', flexShrink: 0 }} />
                                    <div>
                                        <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{branch.name}</div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--color-secondary)' }}>{branch.displayAddress}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <form style={{ display: 'grid', gap: '1rem' }} onSubmit={handleSubmit}>
                        <input
                            type="text"
                            name="_gotcha"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                            style={{ display: 'none' }}
                        />

                        <div>
                            <label htmlFor="contact-name" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--color-primary)' }}>
                                Full Name *
                            </label>
                            <input
                                id="contact-name"
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #cbd5e1', background: '#f8fafc' }}
                            />
                        </div>

                        <div>
                            <label htmlFor="contact-mobile" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--color-primary)' }}>
                                Mobile Number *
                            </label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <select
                                    aria-label="Country Dial Code"
                                    value={countryCode}
                                    onChange={(e) => setCountryCode(e.target.value)}
                                    style={{ width: '105px', padding: '0.85rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: '0.9rem' }}
                                >
                                    {countryCodes.map((c) => (
                                        <option key={`${c.code}-${c.country}`} value={c.code}>
                                            {c.flag} {c.code}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    id="contact-mobile"
                                    type="tel"
                                    required
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value)}
                                    placeholder="e.g. 9991333570"
                                    style={{ flex: 1, padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #cbd5e1', background: '#f8fafc' }}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div>
                                <label htmlFor="contact-email" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--color-primary)' }}>
                                    Email Address
                                </label>
                                <input
                                    id="contact-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Optional email"
                                    style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #cbd5e1', background: '#f8fafc' }}
                                />
                            </div>
                            <div>
                                <label htmlFor="contact-city" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--color-primary)' }}>
                                    Preferred City
                                </label>
                                <select
                                    id="contact-city"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    style={{ width: '100%', padding: '0.85rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid #cbd5e1', background: '#f8fafc' }}
                                >
                                    <option value="Kurukshetra">Kurukshetra</option>
                                    <option value="Mohali">Mohali</option>
                                    <option value="Chandigarh">Chandigarh</option>
                                    <option value="Panchkula">Panchkula</option>
                                    <option value="Zirakpur">Zirakpur</option>
                                    <option value="Kharar">Kharar</option>
                                    <option value="New Chandigarh">New Chandigarh</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="contact-message" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--color-primary)' }}>
                                Property Requirement / Message
                            </label>
                            <textarea
                                id="contact-message"
                                rows="3"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Share plot size, commercial interest, or preferred sector..."
                                style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #cbd5e1', background: '#f8fafc', resize: 'vertical' }}
                            />
                        </div>

                        {status.type === 'error' && (
                            <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b91c1c', fontSize: '0.88rem', fontWeight: 600 }}>
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>{status.text}</span>
                            </div>
                        )}
                        {status.type === 'success' && (
                            <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d', fontSize: '0.88rem', fontWeight: 600 }}>
                                <CheckCircle2 size={16} aria-hidden="true" />
                                <span>{status.text}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={status.type === 'submitting'}
                            className="btn-primary"
                            style={{
                                width: '100%',
                                padding: '0.95rem 1.5rem',
                                borderRadius: 'var(--radius-sm)',
                                background: 'var(--color-primary)',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: '1rem',
                                opacity: status.type === 'submitting' ? 0.7 : 1,
                            }}
                        >
                            {status.type === 'submitting' ? 'Sending Enquiry...' : 'Request Advisory Callback'}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
};

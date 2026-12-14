'use client';

import Link from 'next/link';

export default function RouteError({ reset }) {
    return (
        <section
            style={{
                minHeight: '65vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '7rem 1.5rem 4rem',
                background: 'var(--color-bg-light)',
            }}
        >
            <div
                style={{
                    maxWidth: '580px',
                    width: '100%',
                    background: '#ffffff',
                    borderRadius: 'var(--radius-lg)',
                    padding: '2.5rem 2rem',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid #e2e8f0',
                    textAlign: 'center',
                }}
            >
                <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem', color: 'var(--color-primary)' }}>
                    Unable to Load This Page Right Now
                </h1>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.75rem', lineHeight: 1.65 }}>
                    We encountered a temporary issue while loading property information. Please try again or reach our Kurukshetra (+91-9991333570) or Mohali (+91-9991000570) desk directly.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        onClick={() => reset?.()}
                        style={{
                            padding: '0.75rem 1.4rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--color-primary)',
                            color: '#ffffff',
                            fontWeight: 600,
                        }}
                    >
                        Try Again
                    </button>
                    <Link
                        href="/"
                        style={{
                            padding: '0.75rem 1.4rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid #cbd5e1',
                            color: 'var(--color-primary)',
                            fontWeight: 600,
                            background: '#f8fafc',
                        }}
                    >
                        Return Home
                    </Link>
                </div>
            </div>
        </section>
    );
}

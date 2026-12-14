import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { getReraRegistrations } from '../lib/rera';

export default function ReraBadge({ style = {} }) {
    const registrations = getReraRegistrations();
    if (!registrations.length) {
        return null;
    }

    return (
        <div
            style={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.5rem',
                ...style,
            }}
        >
            {registrations.map((reg) => (
                <div
                    key={`${reg.state}-${reg.number}`}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-sm, 6px)',
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontSize: '0.78rem',
                        fontWeight: 500,
                    }}
                    title="Real Estate Regulatory Authority Registration"
                >
                    <ShieldCheck size={14} style={{ color: 'var(--color-gold, #fbbf24)', flexShrink: 0 }} aria-hidden="true" />
                    <span>
                        {reg.label}: <strong style={{ color: '#fff', letterSpacing: '0.3px' }}>{reg.number}</strong>
                    </span>
                </div>
            ))}
        </div>
    );
}

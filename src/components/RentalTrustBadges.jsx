import React from 'react';

export default function RentalTrustBadges({ rentalTrust, compact = false }) {
    if (!rentalTrust) return null;

    return (
        <div style={{ marginBottom: compact ? '0.85rem' : '1.25rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {rentalTrust.hasActiveMandate && (
                    <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', fontSize: '0.7rem', fontWeight: 800, padding: '3px 8px', borderRadius: '999px' }}>
                        Verified Mandate
                    </span>
                )}
                {rentalTrust.physicalInspectionPassed && (
                    <span style={{ backgroundColor: '#dcfce7', color: '#166534', fontSize: '0.7rem', fontWeight: 800, padding: '3px 8px', borderRadius: '999px' }}>
                        Inspected
                    </span>
                )}
                {rentalTrust.liveHeartbeatHealthy && (
                    <span style={{ backgroundColor: '#ecfeff', color: '#0e7490', fontSize: '0.7rem', fontWeight: 800, padding: '3px 8px', borderRadius: '999px' }}>
                        72h Live Available
                    </span>
                )}
            </div>
            <div style={{ padding: '0.55rem 0.75rem', backgroundColor: 'var(--color-bg-light, #f8fafc)', borderRadius: 'var(--radius-md, 8px)', fontSize: '0.8rem', color: 'var(--color-text-muted, #475569)' }}>
                Deposit: <strong style={{ color: 'var(--color-primary, #0f172a)' }}>₹{Number(rentalTrust.securityDeposit || 0).toLocaleString('en-IN')}</strong>
                {rentalTrust.preferredTenantType ? ` · Preferred: ${rentalTrust.preferredTenantType}` : ''}
            </div>
        </div>
    );
}

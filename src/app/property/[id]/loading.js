export default function PropertyLoading() {
    return (
        <div style={{ padding: '7rem 1.5rem 4rem', maxWidth: '1280px', margin: '0 auto' }} aria-busy="true">
            <div style={{ height: '1.25rem', width: '260px', background: '#e2e8f0', borderRadius: '8px', marginBottom: '1.25rem' }} />
            <div style={{ height: '380px', width: '100%', background: '#e2e8f0', borderRadius: '16px', marginBottom: '2rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                <div style={{ height: '260px', background: '#e2e8f0', borderRadius: '12px' }} />
                <div style={{ height: '260px', background: '#e2e8f0', borderRadius: '12px' }} />
            </div>
        </div>
    );
}

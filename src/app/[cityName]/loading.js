export default function CityLoading() {
    return (
        <div style={{ padding: '7rem 1.5rem 4rem', maxWidth: '1280px', margin: '0 auto' }} aria-busy="true">
            <div style={{ height: '1.5rem', width: '240px', background: '#e2e8f0', borderRadius: '8px', marginBottom: '1.5rem' }} />
            <div style={{ height: '280px', width: '100%', background: '#e2e8f0', borderRadius: '16px', marginBottom: '2rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                <div style={{ height: '220px', background: '#e2e8f0', borderRadius: '12px' }} />
                <div style={{ height: '220px', background: '#e2e8f0', borderRadius: '12px' }} />
                <div style={{ height: '220px', background: '#e2e8f0', borderRadius: '12px' }} />
            </div>
        </div>
    );
}

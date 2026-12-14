'use client';

export default function GlobalError({ reset }) {
    return (
        <html lang="en-IN">
            <body style={{ fontFamily: 'system-ui, sans-serif', margin: 0, background: '#f8fafc', color: '#0f172a' }}>
                <main
                    style={{
                        minHeight: '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2rem',
                    }}
                >
                    <div
                        style={{
                            maxWidth: '540px',
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            borderRadius: '16px',
                            padding: '2.5rem',
                            textAlign: 'center',
                        }}
                    >
                        <h1 style={{ marginBottom: '0.75rem', fontSize: '1.6rem' }}>
                            Bharat Properties — Temporary Service Disruption
                        </h1>
                        <p style={{ color: '#475569', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                            Please reload the page or contact our team on +91-9991333570 (Kurukshetra) or +91-9991000570 (Mohali).
                        </p>
                        <button
                            type="button"
                            onClick={() => reset?.()}
                            style={{
                                padding: '0.75rem 1.5rem',
                                borderRadius: '8px',
                                background: '#0f172a',
                                color: '#ffffff',
                                fontWeight: 600,
                                border: 'none',
                                cursor: 'pointer',
                            }}
                        >
                            Reload Application
                        </button>
                    </div>
                </main>
            </body>
        </html>
    );
}

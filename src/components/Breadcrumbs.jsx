import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items = [], tone = 'light' }) {
    if (!Array.isArray(items) || items.length === 0) return null;

    const isDark = tone === 'dark';
    const textColor = isDark ? 'rgba(241, 245, 249, 0.85)' : 'var(--color-text-muted)';
    const currentColor = isDark ? '#fbbf24' : 'var(--color-primary)';

    return (
        <nav aria-label="Breadcrumb" style={{ marginBottom: '1rem' }}>
            <ol
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.4rem',
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    fontSize: '0.875rem',
                    color: textColor,
                }}
            >
                {items.map((item, idx) => {
                    const isLast = idx === items.length - 1;
                    return (
                        <li
                            key={`${item.path || item.name}-${idx}`}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                        >
                            {idx > 0 && (
                                <ChevronRight size={14} aria-hidden="true" style={{ opacity: 0.65, flexShrink: 0 }} />
                            )}
                            {isLast || !item.path ? (
                                <span
                                    aria-current="page"
                                    style={{
                                        color: currentColor,
                                        fontWeight: 600,
                                        maxWidth: '38ch',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {item.name}
                                </span>
                            ) : (
                                <Link
                                    href={item.path}
                                    style={{
                                        color: textColor,
                                        textDecoration: 'none',
                                        fontWeight: 500,
                                    }}
                                >
                                    {item.name}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

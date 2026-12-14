'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ProjectHeader from './ProjectHeader';
import ProjectOverview from './ProjectOverview';
import ProjectBlocks from './ProjectBlocks';
import ProjectUnits from './ProjectUnits';
import ProjectAmenities from './ProjectAmenities';
import SiteVisitForm from './SiteVisitForm';
import ImageGallery from './ImageGallery';
import ProjectLocation from './ProjectLocation';
import ProjectDeals from './ProjectDeals';
import Breadcrumbs from '../Breadcrumbs';

import { fetchProjectBySlug } from '../../services/crmService';
import SkeletonLoader from '../SkeletonLoader';
import AnswerFirst from '../AnswerFirst';
import { buildProjectAnswerFirst, isUnavailableStatus } from '../../lib/seo';

const ProjectDetailPage = ({
    projectId,
    initialProject = null,
    breadcrumbs = [],
    unavailable = false,
    cityPath = '',
    cityName = '',
    moreCityProjects = [],
    onBookConsultation,
    onAddToCompare,
}) => {
    const [project, setProject] = useState(initialProject);
    const [loading, setLoading] = useState(!initialProject);

    useEffect(() => {
        window.scrollTo(0, 0);
        // Server already supplied the project (SSR/ISR): skip the client round-trip.
        if (initialProject) {
            setProject(initialProject);
            setLoading(false);
            return;
        }
        const fetchProject = async () => {
            try {
                setLoading(true);
                const data = await fetchProjectBySlug(projectId);
                if (data) {
                    setProject(data);
                }
            } catch (error) {
                console.error('Error fetching project:', error);
            } finally {
                setLoading(false);
            }
        };

        if (projectId) {
            fetchProject();
        }
    }, [projectId, initialProject]);

    if (loading) {
        return <SkeletonLoader type="detail" />;
    }

    if (!project) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', gap: '1.5rem', backgroundColor: '#fff' }}>
                <div style={{ fontSize: '5rem', fontWeight: 900, color: '#e2e8f0', letterSpacing: '-0.05em' }}>404</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>Project Not Found</div>
                <button onClick={() => window.history.back()} style={{ marginTop: '1rem', padding: '1rem 2.5rem', backgroundColor: '#0F172A', color: 'white', border: 'none', borderRadius: '16px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>
                    Browse Projects
                </button>
            </div>
        );
    }

    const isUnavailable = unavailable || isUnavailableStatus(project.status);

    return (
        <div style={{ backgroundColor: '#fff', minHeight: '100vh', scrollBehavior: 'smooth' }}>
            {/* Project Header (Sticky) */}
            <ProjectHeader
                project={project}
                onBookConsultation={onBookConsultation}
                onAddToCompare={() => onAddToCompare(project)}
            />

            <div className="container" style={{ paddingTop: '1.25rem' }}>
                <Breadcrumbs items={breadcrumbs} tone="light" />
                {isUnavailable && (
                    <div
                        role="status"
                        style={{
                            marginBottom: '1rem',
                            padding: '1.1rem 1.4rem',
                            borderRadius: '12px',
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#991b1b',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem',
                        }}
                    >
                        <div>
                            <strong>Project Record Currently Marked {project.status || 'Unavailable'}</strong>
                            <p style={{ margin: '0.2rem 0 0', fontSize: '0.92rem' }}>
                                Explore active real estate projects in {cityName || 'our core markets'} or contact our advisory desk for resale inventory.
                            </p>
                        </div>
                        <Link
                            href={cityPath || '/search'}
                            style={{
                                padding: '0.55rem 1.1rem',
                                borderRadius: '8px',
                                background: '#991b1b',
                                color: '#ffffff',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                            }}
                        >
                            Browse {cityName || 'Active'} Projects
                        </Link>
                    </div>
                )}
            </div>

            <AnswerFirst text={buildProjectAnswerFirst(project)} />

            <div>
                {/* Visual Showcase (Gallery) */}
                {project.images && project.images.length > 0 && (
                    <ImageGallery images={project.images} projectName={project.name} />
                )}

                {/* Core Details Container */}
                <div style={{ position: 'relative' }}>
                    {/* Overview & Highlights */}
                    {project.overview && <ProjectOverview project={project} />}

                    {/* Architectural Detail */}
                    {project.blocks && project.blocks.length > 0 && (
                        <ProjectBlocks blocks={project.blocks} />
                    )}

                    {/* Inventory & Pricing */}
                    {project.unitSizes && project.unitSizes.length > 0 && (
                        <ProjectUnits unitSizes={project.unitSizes} floorPlans={project.floorPlans} />
                    )}

                    {/* Experiences & Amenities */}
                    {project.amenities && (
                        <ProjectAmenities amenities={project.amenities} />
                    )}

                    {/* Associated Listings/Deals */}
                    {project.deals && project.deals.length > 0 && (
                        <ProjectDeals deals={project.deals} projectName={project.name} />
                    )}

                    {/* Geography */}
                    {project.address && (
                        <div style={{ padding: '2rem 0', backgroundColor: '#fff' }}>
                            <ProjectLocation address={project.address} projectName={project.name} />
                        </div>
                    )}


                </div>

                {/* Conversion Section (Form) */}
                <div id="visit-form" style={{ padding: '2rem 0 5rem 0', backgroundColor: '#F8FAFC' }}>
                    <SiteVisitForm projectName={project.name} />
                </div>

                {(moreCityProjects.length > 0 || cityPath) && (
                    <section className="container" style={{ padding: '2.5rem 1rem' }}>
                        <div style={{ padding: '2rem', borderRadius: '20px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                                <h2 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--color-primary)' }}>
                                    Explore Other Projects {cityName ? `in ${cityName}` : ''}
                                </h2>
                                <Link href={cityPath || '/search'} style={{ fontWeight: 600, color: 'var(--color-accent)', fontSize: '0.92rem' }}>
                                    All {cityName || ''} Properties →
                                </Link>
                            </div>
                            {moreCityProjects.length > 0 && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                                    {moreCityProjects.map((item) => (
                                        <Link
                                            key={item.id || item.slug}
                                            href={`/project/${encodeURIComponent(item.slug || item.id)}`}
                                            style={{
                                                padding: '1rem',
                                                borderRadius: '12px',
                                                background: '#ffffff',
                                                border: '1px solid #e2e8f0',
                                                display: 'block',
                                            }}
                                        >
                                            <div style={{ fontWeight: 700, color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
                                                {item.name}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                                {item.location || cityName || 'North India'}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                )}
            </div>

            {/* Bottom Floating CTA Section */}
            <section style={{
                padding: '6rem 0',
                background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                color: 'white',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1, backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    <h2 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '1.5rem', letterSpacing: '-0.02em', color: '#ffffff' }}>
                        Ready to Visit <span style={{ color: '#fbbf24' }}>{project.name}?</span>
                    </h2>
                    <p style={{ fontSize: '1.15rem', marginBottom: '3rem', opacity: 0.85, maxWidth: '700px', margin: '0 auto 3rem auto', lineHeight: '1.6' }}>
                        Schedule a guided on-ground site visit with Bharat Properties to inspect layout plans and current inventory.
                    </p>
                    <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                            onClick={() => document.getElementById('visit-form')?.scrollIntoView({ behavior: 'smooth' })}
                            style={{ padding: '1.25rem 3rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '20px', fontSize: '1.1rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)' }}
                            onMouseEnter={(e) => e.target.style.transform = 'translateY(-4px) scale(1.02)'}
                            onMouseLeave={(e) => e.target.style.transform = 'translateY(0) scale(1)'}
                        >
                            Request Site Visit
                        </button>
                        <button
                            onClick={onBookConsultation}
                            style={{ padding: '1.25rem 3rem', backgroundColor: 'transparent', color: 'white', border: '2px solid rgba(255,255,255,0.2)', borderRadius: '20px', fontSize: '1.1rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.3s' }}
                            onMouseEnter={(e) => {
                                e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
                                e.target.style.borderColor = 'white';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = 'transparent';
                                e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                            }}
                        >
                            Talk to Executive
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ProjectDetailPage;

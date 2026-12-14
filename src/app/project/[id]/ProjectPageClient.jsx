'use client';

import { useGlobal } from '../../../context/GlobalContext';
import ProjectDetailPage from '../../../components/project-detail/ProjectDetailPage';

export default function ProjectPageClient({
    initialProject,
    breadcrumbs = [],
    unavailable = false,
    cityPath = '',
    cityName = '',
    moreCityProjects = [],
}) {
    const { setShowConsultationModal, handleAddComparisonProject } = useGlobal();

    return (
        <ProjectDetailPage
            projectId={initialProject.slug || initialProject.id}
            initialProject={initialProject}
            breadcrumbs={breadcrumbs}
            unavailable={unavailable}
            cityPath={cityPath}
            cityName={cityName}
            moreCityProjects={moreCityProjects}
            onBookConsultation={() => setShowConsultationModal(true)}
            onAddToCompare={handleAddComparisonProject}
        />
    );
}

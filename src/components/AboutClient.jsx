'use client';

import AboutPage from './AboutPage';
import { useGlobal } from '../context/GlobalContext';

export default function AboutClient({ breadcrumbs = [] }) {
    const { setShowConsultationModal, setShowExpertModal } = useGlobal();
    return (
        <AboutPage
            breadcrumbs={breadcrumbs}
            onBookConsultation={() => setShowConsultationModal?.(true)}
            onTalkToExpert={() => setShowExpertModal?.(true)}
        />
    );
}

'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import MagicLinkLanding from '../../../../components/portal/MagicLinkLanding';

export default function PortalActionPage() {
    const params = useParams();
    return <MagicLinkLanding token={params?.token} mode="action" />;
}

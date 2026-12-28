'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getPortalSession } from '../../services/portalService';

export default function PortalIndexPage() {
    const router = useRouter();
    useEffect(() => {
        const s = getPortalSession();
        if (!s?.token) {
            router.replace('/portal/login');
        } else {
            router.replace(s.portalRole === 'tenant' ? '/portal/tenant' : '/portal/owner');
        }
    }, [router]);
    return null;
}

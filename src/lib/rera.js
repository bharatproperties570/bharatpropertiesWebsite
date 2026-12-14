/* global process */
// Verified RERA & regulatory credential helpers.
// Reads strictly from configured environment variables; never invents registration numbers.

const PLACEHOLDER_RE = /^(todo|tba|tbd|na|n\/a|none|pending|applied|null|undefined|-+)$/i;

function normalizeRegValue(value) {
    if (typeof value !== 'string') return '';
    const trimmed = value.trim();
    if (!trimmed || PLACEHOLDER_RE.test(trimmed)) return '';
    return trimmed;
}

export function getReraRegistrations(env = process.env) {
    const source = env || {};
    const registrations = [];

    const haryana = normalizeRegValue(source.NEXT_PUBLIC_RERA_NUMBER_HARYANA);
    const punjab = normalizeRegValue(source.NEXT_PUBLIC_RERA_NUMBER_PUNJAB);
    const generic = normalizeRegValue(source.NEXT_PUBLIC_RERA_NUMBER);

    if (haryana) {
        registrations.push({
            state: 'Haryana',
            authority: 'HRERA',
            label: 'Haryana RERA',
            number: haryana,
        });
    }
    if (punjab) {
        registrations.push({
            state: 'Punjab',
            authority: 'Punjab RERA',
            label: 'Punjab RERA',
            number: punjab,
        });
    }
    if (generic && generic !== haryana && generic !== punjab) {
        registrations.push({
            state: 'India',
            authority: 'RERA',
            label: 'RERA Reg.',
            number: generic,
        });
    }

    return registrations;
}

export function hasVerifiedRera(env = process.env) {
    return getReraRegistrations(env).length > 0;
}

export function getReraCredentialSchemas(env = process.env) {
    const registrations = getReraRegistrations(env);
    if (!registrations.length) return undefined;

    return registrations.map((reg) => ({
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'license',
        name: `${reg.label} Registration`,
        identifier: reg.number,
        recognizedBy: {
            '@type': 'GovernmentOrganization',
            name: reg.authority,
        },
    }));
}

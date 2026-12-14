import WaActionClient from './WaActionClient';

export const metadata = {
  title: 'Schedule Site Visit | Bharat Properties',
  robots: { index: false, follow: false },
};

export default async function WaActionPage({ params }) {
  const { token } = await params;
  return <WaActionClient token={token} />;
}

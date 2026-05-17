import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = "Vix Technologies — Building Tomorrow's Digital Ecosystem";
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

  // Fetch logo as arraybuffer for edge runtime
  let logoSrc: string | null = null;
  try {
    const res = await fetch(`${BASE_URL}/logo-round-white.png`);
    if (res.ok) {
      const buf = await res.arrayBuffer();
      const b64 = Buffer.from(buf).toString('base64');
      logoSrc = `data:image/png;base64,${b64}`;
    }
  } catch {
    // Falls back to text wordmark below
  }

  return new ImageResponse(
    (
      <div
        style={{
          background: '#0a0a0f',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(0,102,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,102,255,0.05) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        {/* Blue glow */}
        <div style={{ position: 'absolute', top: '-150px', left: '-150px', width: '550px', height: '550px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,102,255,0.2) 0%, transparent 70%)' }} />
        {/* Purple glow */}
        <div style={{ position: 'absolute', bottom: '-150px', right: '-80px', width: '480px', height: '480px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(157,78,221,0.18) 0%, transparent 70%)' }} />
        {/* Emerald glow */}
        <div style={{ position: 'absolute', bottom: '-100px', left: '200px', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,200,150,0.1) 0%, transparent 70%)' }} />

        {/* Main content */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
            padding: '0 80px',
            textAlign: 'center',
          }}
        >
          {/* Wordmark — logo image if available, text fallback otherwise */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '4px' }}>
            {logoSrc ? (
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', overflow: 'hidden', border: '2px solid white', display: 'flex' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoSrc} alt="Vix Technologies" width={52} height={52} style={{ borderRadius: '50%', objectFit: 'cover' }} />
              </div>
            ) : (
              <div style={{ width: '52px', height: '52px', borderRadius: '13px', background: 'linear-gradient(135deg, #0066FF 0%, #0052CC 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(0,102,255,0.4)' }}>
                <span style={{ color: 'white', fontWeight: 900, fontSize: '18px', letterSpacing: '1.5px' }}>Vix</span>
              </div>
            )}
            <span style={{ color: '#f0ece4', fontSize: '26px', fontWeight: 700, letterSpacing: '-0.3px' }}>
              Technologies
            </span>
          </div>

          {/* Divider */}
          <div style={{ width: '48px', height: '2px', background: 'linear-gradient(90deg, #0066FF, #9D4EDD)', borderRadius: '2px' }} />

          {/* Headline */}
          <h1 style={{ color: '#ffffff', fontSize: '54px', fontWeight: 900, lineHeight: 1.1, margin: 0, letterSpacing: '-1.5px', maxWidth: '900px' }}>
            Building Tomorrow&apos;s{' '}
            <span style={{ color: '#0066FF' }}>Digital Ecosystem</span>
          </h1>

          {/* Tagline */}
          <p style={{ color: '#6b7280', fontSize: '20px', margin: 0, lineHeight: 1.5, letterSpacing: '0.3px' }}>
            Software Development · Data Intelligence · AI & Machine Learning
          </p>

          {/* Subsidiary pills */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
            {[
              { label: 'Vix Software Solutions', color: '#0066FF' },
              { label: 'Vix Data Intelligence',  color: '#00C896' },
              { label: 'Vix AI Labs',             color: '#9D4EDD' },
            ].map((pill) => (
              <div
                key={pill.label}
                style={{ padding: '7px 18px', border: `1px solid ${pill.color}50`, borderRadius: '8px', background: `${pill.color}12`, color: pill.color, fontSize: '13px', fontWeight: 600, letterSpacing: '0.3px' }}
              >
                {pill.label}
              </div>
            ))}
          </div>

          {/* Location */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00C896' }} />
            <p style={{ color: '#4b5563', fontSize: '14px', margin: 0, letterSpacing: '0.5px' }}>
              Nairobi, Kenya · Est. 2023
            </p>
          </div>
        </div>

        {/* Bottom gradient bar */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, #0066FF 0%, #00C896 40%, #9D4EDD 100%)' }} />
      </div>
    ),
    { ...size }
  );
}
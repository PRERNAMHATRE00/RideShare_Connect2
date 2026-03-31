// AdBanner — replace data-ad-client and data-ad-slot with your Google AdSense values
// To activate: sign up at https://adsense.google.com, get approved, add your publisher ID below
// Current state: shows a placeholder until AdSense is configured

const AD_CLIENT = ''; // e.g. 'ca-pub-XXXXXXXXXXXXXXXX'
const AD_SLOT = '';   // e.g. '1234567890'

export default function AdBanner({ style = 'horizontal' }) {
  // If AdSense not configured, show placeholder
  if (!AD_CLIENT) {
    return (
      <div className="w-full flex items-center justify-center text-xs rounded-xl"
        style={{
          background: '#f0f4ff',
          border: '1px dashed #c5cae9',
          color: '#9fa8da',
          height: style === 'horizontal' ? '60px' : '250px',
          minWidth: style === 'horizontal' ? '100%' : '300px'
        }}>
        Ad space — Configure Google AdSense to show real ads
      </div>
    );
  }

  // Real AdSense ad
  return (
    <ins className="adsbygoogle"
      style={{ display: 'block', width: '100%', height: style === 'horizontal' ? '60px' : '250px' }}
      data-ad-client={AD_CLIENT}
      data-ad-slot={AD_SLOT}
      data-ad-format="auto"
      data-full-width-responsive="true" />
  );
}

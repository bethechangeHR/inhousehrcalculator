"use client";

import Script from "next/script";
import {
  isPixelEnabled,
  metaPixelId,
  googleAdsId,
  linkedinPartnerId,
} from "@/channels/pixel";

/**
 * PixelBootstrap
 *
 * Injects the retargeting pixel base scripts, gated on NEXT_PUBLIC_ENABLE_PIXEL.
 * Meta is the primary pixel and fires a standard PageView on load. Google and
 * LinkedIn base scripts load only when their own env IDs are set, so they are
 * clean, dormant hooks until switched on. No pixel ID is hardcoded; if the flag
 * is on but no Meta ID is set, nothing is injected.
 */
export function PixelBootstrap() {
  if (!isPixelEnabled()) return null;

  const metaId = metaPixelId();
  const googleId = googleAdsId();
  const linkedinId = linkedinPartnerId();

  return (
    <>
      {metaId && (
        <Script id="meta-pixel-base" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window,document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {googleId && (
        <>
          <Script
            id="google-ads-base"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${googleId}`}
          />
          <Script id="google-ads-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${googleId}');
            `}
          </Script>
        </>
      )}

      {linkedinId && (
        <Script id="linkedin-insight-base" strategy="afterInteractive">
          {`
            _linkedin_partner_id = "${linkedinId}";
            window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
            window._linkedin_data_partner_ids.push(_linkedin_partner_id);
            (function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};
            window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];
            var b=document.createElement("script");b.type="text/javascript";b.async=true;
            b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";
            s.parentNode.insertBefore(b,s);})(window.lintrk);
          `}
        </Script>
      )}
    </>
  );
}

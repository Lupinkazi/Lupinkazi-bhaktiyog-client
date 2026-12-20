import { copy } from "@/data/i18n/footer";
import { copy as contact } from "@/data/i18n/contact-us";
import type { Localized } from "@/data/locale";
import { localPath } from "@/data/locale";
import Image from "next/image";
import Link from "next/link";
import { FaFacebook, FaTiktok, FaYoutube } from "react-icons/fa6";
import { facebookPageUrl, facebookProfileUrl, tiktokProfileUrl, youtubeChannelUrl } from "@/data/social";
import { getOffices } from "@/data/site-content";

export default function Footer({ locale }: Localized) {
  const t = copy[locale];
  const offices = getOffices(locale);
  const socials = [
    { href: facebookPageUrl, label: t.foundation, platform: "Facebook", Icon: FaFacebook },
    { href: facebookProfileUrl, label: t.narayanSanjel, platform: "Facebook", Icon: FaFacebook },
    { href: youtubeChannelUrl, label: "YouTube", platform: "YouTube", Icon: FaYoutube },
    { href: tiktokProfileUrl, label: "TikTok", platform: "TikTok", Icon: FaTiktok },
  ];

  return (
    <footer className="site-footer" id="contact">
      <div className="site-container footer-grid">
        <div>
          <Link href={localPath(locale, "/")} className="footer-brand">
            <Image src="/images/bhakti-yoga-foundation-nepal-seal.webp" alt="" width={64} height={64} />
            <span>{t.bhaktiYogFoundationNepal}</span>
          </Link>
          <p>{t.anInitiativeForSpiritualAwakening}</p>
          <p className="footer-quote">
            <span lang="sa">वसुधैव कुटुम्बकम्</span>
            <br />
            {t.theWorldIsOneFamily}
          </p>
          <h2 className="footer-social-heading">{t.connectWithUs}</h2>
          <div className="footer-socials">
            {socials.map(({ href, label, platform, Icon }) => (
              <a
                key={href}
                className="footer-social-link"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label === platform ? label : label + " · " + platform} (${t.opensInNewTab})`}
              >
                <span className="footer-social-icon" data-platform={platform}>
                  <Icon size={24} aria-hidden="true" focusable="false" />
                </span>
                {label}
              </a>
            ))}
          </div>
        </div>
        <div>
          <h2>{t.explore}</h2>
          <ul>
            <li>
              <Link href={localPath(locale, "/about-us")}>{t.aboutUs}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/mission")}>{t.objectives}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/campaigns")}>{t.campaigns}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/programs")}>{t.programs}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/publications")}>{t.ourPublications}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/gallery")}>{t.gallery}</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2>{t.ourCampaigns}</h2>
          <ul>
            <li>
              <Link href={localPath(locale, "/campaigns#gausewa")}>{t.gausewaAndCowProtection}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/campaigns#gurukul")}>{t.vedicGurukul}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/campaigns#initiatives")}>{t.otherInitiatives}</Link>
            </li>
            <li>
              <Link href={localPath(locale, "/contact-us#support")}>{contact[locale].support}</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2>{t.contact}</h2>
          <p>{offices[0].address}</p>
          <a href={`tel:${offices[0].tel}`}>{offices[0].phone}</a>
          <p>{t.registrationNo1476SocialWelfare}</p>
          <Link href={localPath(locale, "/contact-us#inquiry")}>{t.sendAnInquiry}</Link>
        </div>
      </div>
      <div className="footer-bottom site-container">
        <span>
          © {new Date().getFullYear()} {t.bhaktiYogFoundationNepal}
        </span>
        <span>{t.radheRadheJaiShriKrishna}</span>
      </div>
    </footer>
  );
}

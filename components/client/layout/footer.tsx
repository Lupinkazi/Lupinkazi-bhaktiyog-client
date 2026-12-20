import { copy } from "@/data/i18n/footer";
import type { Localized } from "@/data/locale";
import { localPath } from "@/data/locale";
import Image from "next/image";
import Link from "next/link";
import { FaFacebookF } from "react-icons/fa";
import { facebookPageUrl } from "@/data/social";
import { getOffices } from "@/data/site-content";

export default function Footer({ locale }: Localized) {
  const t = copy[locale];
  const offices = getOffices(locale);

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
          <a
            className="footer-social-link"
            href={facebookPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.facebookPageOpensInA}
          >
            <FaFacebookF size={20} aria-hidden="true" focusable="false" />
          </a>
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

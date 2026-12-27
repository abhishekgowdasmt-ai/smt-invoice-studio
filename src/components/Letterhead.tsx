import type { ReactNode } from "react";
import type { Company } from "../types";

const logoSrc = `${import.meta.env.BASE_URL}brand/logo.png`;

export function Letterhead({ company, children }: { company: Company; children: ReactNode }) {
  return (
    <article className="invoice-sheet letterhead">
      <header className="lh-head">
        <img src={logoSrc} alt="" />
        <div className="lh-brand">
          <div className="lh-name">
            <span className="o">SHREE</span> <span className="b">MARUTHI</span> <span className="c">TRAVELS</span>
          </div>
          <div className="lh-rule" />
          <div className="lh-gstin">GSTIN: {company.gstin}</div>
        </div>
        <svg className="lh-wave lh-wave-top" viewBox="0 0 240 150" aria-hidden="true">
          <path d="M18 0h222v78c-46-8-78-28-118-52C92 10 58 2 18 0Z" fill="#27b4e6" />
          <path d="M62 0h178v108c-52-10-86-34-124-62C96 30 78 12 62 0Z" fill="#1f6fbf" />
          <path d="M118 0h122v62c-38-6-68-24-96-46-10-7-18-12-26-16Z" fill="#163f86" />
        </svg>
      </header>

      <div className="lh-body">{children}</div>

      <footer className="lh-foot">
        <div className="lh-contacts">
          <span>
            <i />
            {company.phone1}
            <br />
            {company.phone2}
          </span>
          <span>
            <i />
            {company.email}
          </span>
          <span>
            <i />
            {company.website}
          </span>
        </div>
        <div className="lh-address">
          <svg className="lh-wave lh-wave-foot" viewBox="0 0 800 28" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 18c120-18 220-16 340-4 140 14 250 12 460-10v24H0Z" fill="#1f6fbf" />
          </svg>
          <p>
            <i />
            <span>{company.address}</span>
          </p>
        </div>
      </footer>
    </article>
  );
}

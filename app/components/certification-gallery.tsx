import Image from "next/image";

const certifications = [
  { title: "Oracle AI Database Certified Foundations Associate", issuer: "Oracle", issuerKey: "oracle", mark: "ORACLE", kind: "Professional certification", date: "Sep 17, 2026", image: "/certifications/oracle-ai-database.jpg", href: "/certifications/oracle-ai-database.pdf", link: "View certificate" },
  { title: "AWS Academy Graduate - Generative AI Foundations", issuer: "AWS Academy", issuerKey: "aws", mark: "AWS", kind: "Training badge · 12 hours", date: "Sep 30, 2026", href: "https://www.credly.com/badges/f9c418e1-221f-49e3-b232-9121e1e4ce69", link: "Verify badge" },
  { title: "AWS Academy Graduate - Cloud Developing", issuer: "AWS Academy", issuerKey: "aws", mark: "AWS", kind: "Training badge · 40 hours", date: "Nov 2, 2026", image: "/certifications/aws-cloud-developing.png", href: "https://www.credly.com/go/dbgV299X", link: "Verify badge" },
  { title: "AWS Academy Graduate - Data Engineering", issuer: "AWS Academy", issuerKey: "aws", mark: "AWS", kind: "Training badge · 40 hours", date: "Sep 30, 2026", href: "https://www.credly.com/go/jUAtoE72", link: "Verify badge" },
  { title: "AWS Academy Graduate - Machine Learning Foundations", issuer: "AWS Academy", issuerKey: "aws", mark: "AWS", kind: "Training badge · 20 hours", date: "Sep 30, 2026", href: "https://www.credly.com/go/G3WtAzDS", link: "Verify badge" },
  { title: "Huawei AI for Everyone", issuer: "Digital Talent Academy · Komdigi", issuerKey: "huawei", mark: "HUAWEI AI", kind: "Training certificate · 3 hours", date: "2026", href: "/certifications/huawei-ai-for-everyone.pdf", link: "View certificate" },
  { title: "Pengenalan Data Science dan Pemanfaatannya di Berbagai Sektor", issuer: "Digital Talent Academy · Komdigi", issuerKey: "huawei", mark: "DATA SCIENCE", kind: "Training certificate · 1 hour", date: "2026", href: "/certifications/komdigi-data-science.pdf", link: "View certificate" },
  { title: "HCIA-Datacom V1.0 Course (Indonesian)", issuer: "Huawei ICT Academy", issuerKey: "huawei", mark: "HCIA", kind: "Course completion", date: "Nov 24, 2025", image: "/certifications/huawei-hcia-datacom.png", href: "/certifications/huawei-hcia-datacom.png", link: "View certificate" },
  { title: "Overview of AI (Indonesian)", issuer: "Huawei ICT Academy", issuerKey: "huawei", mark: "HUAWEI AI", kind: "Course completion", date: "Nov 5, 2026", image: "/certifications/huawei-overview-ai.png", href: "/certifications/huawei-overview-ai.png", link: "View certificate" },
  { title: "Belajar Dasar Cloud dan Gen AI di AWS", issuer: "Dicoding", issuerKey: "dicoding", mark: "DICODING", kind: "Course certificate", date: "Oct 28, 2025", href: "https://www.dicoding.com/certificates/07Z6JJ9N2XQR", link: "Verify certificate" },
  { title: "Belajar Dasar AI", issuer: "Dicoding", issuerKey: "dicoding", mark: "DICODING", kind: "Course certificate", date: "Oct 27, 2025", href: "https://www.dicoding.com/certificates/ERZR22VYQPYV", link: "Verify certificate" },
  { title: "AWS Certified Developer - Associate · Official Practice Exam", issuer: "AWS Training & Certification", issuerKey: "aws", mark: "AWS", kind: "Practice exam completion", date: "Nov 2, 2026", href: "/certifications/aws-developer-practice-exam.pdf", link: "View completion certificate" },
  { title: "AWS Certified Solutions Architect - Associate · Official Practice Exam", issuer: "AWS Training & Certification", issuerKey: "aws", mark: "AWS", kind: "Practice exam completion", date: "Nov 2, 2026", href: "/certifications/aws-solutions-architect-practice-exam.pdf", link: "View completion certificate" },
  { title: "AWS Certified Cloud Practitioner · Official Practice Exam", issuer: "AWS Training & Certification", issuerKey: "aws", mark: "AWS", kind: "Practice exam completion", date: "Nov 2, 2026", href: "/certifications/aws-cloud-practitioner-practice-exam.pdf", link: "View completion certificate" },
  { title: "AWS Certified AI Practitioner · Official Practice Exam", issuer: "AWS Training & Certification", issuerKey: "aws", mark: "AWS", kind: "Practice exam completion", date: "Nov 2, 2026", href: "/certifications/aws-ai-practitioner-practice-exam.pdf", link: "View completion certificate" },
];

export default function CertificationGallery() {
  return (
    <div className="certification-grid">
      {certifications.map((certification, index) => {
        const external = certification.href.startsWith("https://");

        return (
          <article className="certification-card" key={certification.title}>
            <div className="certification-art" data-provider={certification.issuerKey}>
              {certification.image ? (
                <Image
                  src={certification.image}
                  alt={`${certification.title} - certificate`}
                  fill
                  unoptimized
                  sizes="(max-width: 620px) 90vw, (max-width: 900px) 45vw, 30vw"
                />
              ) : (
                <div className="certification-art-placeholder" aria-hidden="true">
                  <strong>{certification.mark}</strong>
                  <span>Certificate and training record</span>
                </div>
              )}
            </div>
            <div className="certification-card-copy">
              <div className="certification-meta"><span>{certification.kind}</span><span>{certification.date}</span></div>
              <h3>{certification.title}</h3>
              <p>{certification.issuer}</p>
              <a className="certification-link" href={certification.href} target="_blank" rel={external ? "noreferrer" : undefined}>
                {certification.link}<span aria-hidden="true">↗</span>
              </a>
            </div>
            <span className="certification-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          </article>
        );
      })}
    </div>
  );
}

export default function SectionHead({ label }) {
  return (
    <div className="section-head" data-component="section-head">
      <span className="mono mono--xs section-head__label">{label}</span>
      <span className="section-head__line" aria-hidden="true" />
    </div>
  );
}

import logoDefault from "../../images/inpath1.png";
interface LogoProps {
  className?: string;
  src?: string;
  alt?: string;
}

const Logo = ({ className, src = logoDefault, alt = "Inpath Technologies" }: LogoProps) => {
  const handleError: React.ReactEventHandler<HTMLImageElement> = (e) => {
    const img = e.currentTarget;
    // first fallback
    if (img.src.includes("inpath1.png")) {
      img.src = "/inpath.png";
      return;
    }
    // second fallback
    if (img.src.endsWith("/inpath.png")) {
      img.src = "/favicon.ico";
    }
  };

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="eager"
      decoding="async"
      onError={handleError}
    />
  );
};

export default Logo;
export { Logo };



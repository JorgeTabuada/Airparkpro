import { Link } from "wouter";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ className = "", size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: { img: "h-8", text: "text-base" },
    md: { img: "h-12", text: "text-xl" },
    lg: { img: "h-16", text: "text-2xl" },
  };

  return (
    <Link href="/">
      <a className={`flex items-center gap-3 ${className}`}>
        <div className="flex flex-col items-center">
          <img
            src="/airpark-logo.png"
            alt="Airpark"
            className={`${sizes[size].img} object-contain`}
          />
          <span className="text-xs font-bold text-primary mt-0.5 tracking-wider">
            PRO
          </span>
        </div>
        {showText && (
          <div>
            <h1 className={`${sizes[size].text} font-semibold tracking-tight text-foreground`}>
              Airpark Pro
            </h1>
            <p className="text-xs text-muted-foreground">
              Gestão de Estacionamento
            </p>
          </div>
        )}
      </a>
    </Link>
  );
}

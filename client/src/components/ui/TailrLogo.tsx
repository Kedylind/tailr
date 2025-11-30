import { cn } from "@/lib/utils";

interface TailrLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showIcon?: boolean;
}

export function TailrLogo({ size = 'md', className, showIcon = true }: TailrLogoProps) {
  const sizes = {
    sm: { icon: 16, text: 'text-lg', gap: 'gap-1' },
    md: { icon: 24, text: 'text-2xl', gap: 'gap-1.5' },
    lg: { icon: 32, text: 'text-3xl', gap: 'gap-2' }
  };

  const { icon, text, gap } = sizes[size];

  return (
    <div className={cn("flex items-center", gap, className)}>
      {showIcon && (
        <svg 
          width={icon} 
          height={icon * 1.3} 
          viewBox="0 0 24 31" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="text-[#9B2335]"
        >
          <path 
            d="M12 0C5.373 0 0 5.373 0 12c0 9 12 19 12 19s12-10 12-19c0-6.627-5.373-12-12-12z" 
            fill="currentColor"
          />
          <path 
            d="M12 7l1.5 3.5L17 12l-3.5 1.5L12 17l-1.5-3.5L7 12l3.5-1.5L12 7z" 
            fill="#fdfbf7"
          />
        </svg>
      )}
      <span className={cn(
        "logo-text font-semibold tracking-tight text-[#9B2335]",
        text
      )}>
        Tailr
      </span>
    </div>
  );
}

export function TailrIcon({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg 
      width={size} 
      height={size * 1.3} 
      viewBox="0 0 24 31" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-[#9B2335]", className)}
    >
      <path 
        d="M12 0C5.373 0 0 5.373 0 12c0 9 12 19 12 19s12-10 12-19c0-6.627-5.373-12-12-12z" 
        fill="currentColor"
      />
      <path 
        d="M12 7l1.5 3.5L17 12l-3.5 1.5L12 17l-1.5-3.5L7 12l3.5-1.5L12 7z" 
        fill="#fdfbf7"
      />
    </svg>
  );
}

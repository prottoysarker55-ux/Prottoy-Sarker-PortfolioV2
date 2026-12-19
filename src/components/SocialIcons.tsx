interface IconProps {
  className?: string;
}

export function FacebookIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.915 3.777-3.915 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.775-1.63 1.57v1.887h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.918 8.437-9.94Z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.25" cy="6.75" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GitHubIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.59 2 12.253c0 4.53 2.865 8.372 6.839 9.728.5.095.682-.222.682-.494 0-.244-.009-.89-.014-1.747-2.782.619-3.369-1.374-3.369-1.374-.455-1.184-1.11-1.499-1.11-1.499-.908-.635.069-.622.069-.622 1.004.072 1.532 1.057 1.532 1.057.892 1.566 2.341 1.114 2.91.852.092-.662.35-1.114.636-1.37-2.22-.259-4.555-1.138-4.555-5.064 0-1.118.39-2.033 1.029-2.75-.103-.26-.446-1.304.098-2.718 0 0 .84-.276 2.75 1.05a9.35 9.35 0 0 1 2.504-.346c.85.004 1.705.118 2.504.346 1.909-1.326 2.748-1.05 2.748-1.05.545 1.414.202 2.458.1 2.718.64.717 1.028 1.632 1.028 2.75 0 3.936-2.339 4.802-4.566 5.056.359.317.678.943.678 1.901 0 1.373-.012 2.48-.012 2.817 0 .274.18.594.688.493C19.138 20.622 22 16.78 22 12.253 22 6.59 17.523 2 12 2Z" />
    </svg>
  );
}

export function LinkedInIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.5 3h-15A1.5 1.5 0 0 0 3 4.5v15A1.5 1.5 0 0 0 4.5 21h15a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 19.5 3ZM8.34 18.338H5.667V9.747H8.34v8.591ZM7.003 8.574a1.548 1.548 0 1 1 0-3.096 1.548 1.548 0 0 1 0 3.096Zm11.335 9.764h-2.669v-4.177c0-.996-.018-2.278-1.388-2.278-1.389 0-1.601 1.086-1.601 2.206v4.249h-2.667V9.747h2.56v1.174h.037c.356-.675 1.227-1.387 2.526-1.387 2.703 0 3.202 1.779 3.202 4.092v4.712Z" />
    </svg>
  );
}

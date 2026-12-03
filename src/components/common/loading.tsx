/**
 * Indicateur de chargement squelette réutilisable.
 *
 * @param props.lines - Nombre de lignes de skeletons
 * @param props.className - Classes CSS supplémentaires
 */
interface LoadingProps {
  lines?: number;
  className?: string;
}

const Loading = ({ lines = 3, className }: LoadingProps) => {
  return (
    <div className={`
      space-y-2 ${className || ""}
    `}>
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className="h-6 w-full animate-pulse rounded-md bg-slate-200" />
      ))}
    </div>
  );
};

Loading.displayName = "Loading";

export { Loading };
import { Loader2 } from "lucide-react";

const FullScreenLoading = () => {
  return (
    <div className="w-full bg-zinc-100/80 grid place-items-center min-h-screen">
      <Loader2
        className="animate-spin text-zinc-400"
        strokeWidth={1}
        size={64}
      />
    </div>
  );
};

export default FullScreenLoading;